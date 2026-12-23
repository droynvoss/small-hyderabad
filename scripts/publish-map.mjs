import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import {ListObjectsV2Command, PutObjectCommand, S3Client} from '@aws-sdk/client-s3';
import {mapOrigin} from '../src/map-delivery.mjs';
import {checkHash, checkMapFile, eachFile, mapFiles} from './map-mirror.mjs';

const prefix = 'assets/map/';

export function uploadConfig(env) {
  const preview = env.VERCEL_ENV === 'preview' && env.VERCEL_GIT_COMMIT_REF === 'dev';
  if (!preview && env.VERCEL_ENV !== 'production') return;
  const fields = ['R2_ACCOUNT_ID','R2_BUCKET','R2_ACCESS_KEY_ID','R2_SECRET_ACCESS_KEY'];
  if (!fields.some(key=>env[key]?.trim())) return;
  for (const key of [...fields,'MAP_ASSET_ORIGIN']) {
    if (!env[key]?.trim()) throw Error('Incomplete R2 upload configuration. Missing '+key);
  }
  const account = env.R2_ACCOUNT_ID.trim();
  if (!/^[a-f0-9]{32}$/i.test(account)) throw Error('R2_ACCOUNT_ID must be the 32-character account ID');
  return {
    origin:mapOrigin(env.MAP_ASSET_ORIGIN),
    bucket:env.R2_BUCKET.trim(),
    endpoint:'https://'+account+'.r2.cloudflarestorage.com',
    credentials:{accessKeyId:env.R2_ACCESS_KEY_ID.trim(),secretAccessKey:env.R2_SECRET_ACCESS_KEY.trim()},
  };
}

export async function publishMap(config, site, directory='dist/assets/map') {
  const {origin, bucket:Bucket, endpoint, credentials} = config;
  const {names,samples} = mapFiles(directory);
  const client = new S3Client({
    endpoint, credentials, region:'auto', forcePathStyle:true,
    requestChecksumCalculation:'WHEN_REQUIRED', maxAttempts:3,
  });
  try {
    // A single paginated inventory avoids hundreds of HEADs on unchanged builds.
    const existing = new Map();
    let token;
    do {
      const page = await client.send(new ListObjectsV2Command({Bucket,Prefix:prefix,ContinuationToken:token}));
      for (const object of page.Contents ?? []) existing.set(object.Key,object.Size);
      token = page.NextContinuationToken;
    } while (token);

    let uploaded = 0;
    const verify = new Set(samples);
    await eachFile(names, async file=>{
      const Key = prefix+file;
      const Body = readFileSync(join(directory,file));
      checkHash(file,Body);
      if (existing.has(Key)) {
        if (existing.get(Key) !== Body.length) throw Error('Conflicting immutable R2 object '+Key);
        return;
      }
      try {
        await client.send(new PutObjectCommand({
          Bucket, Key, Body, IfNoneMatch:'*',
          ContentType:file.endsWith('.json') ? 'application/json' : 'application/gzip',
          CacheControl:'public, max-age=31536000, immutable',
        }));
        uploaded++;
      } catch (error) {
        // A concurrent build may have published this same hash. Verify it below.
        if (error.$metadata?.httpStatusCode !== 412) throw error;
      }
      verify.add(file);
    });
    await eachFile(verify, async file=>{
      if (!await checkMapFile(origin,site,file)) throw Error('Missing immutable cache policy on '+file);
    });
    console.log('R2 map: '+uploaded+' uploaded, '+(names.length-uploaded)+' already present, '+verify.size+' verified via '+origin);
  } finally {
    client.destroy();
  }
}
