import { cronJobs } from 'convex/server';
import { internal } from './_generated/api';

const crons=cronJobs();
crons.hourly('expire flight cache',{minuteUTC:37},internal.flightCache.cleanup,{});
export default crons;
