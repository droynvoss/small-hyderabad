"""Shared terrain palette for ESA WorldCover 2021 v200 (CC BY 4.0)."""
import numpy as np
from PIL import Image, ImageFilter

SOURCE = "https://esa-worldcover.s3.eu-central-1.amazonaws.com/v200/2021/map/ESA_WorldCover_10m_2021_v200_N15E078_Map.tif"
PAPER = (192, 196, 183)
PIGMENT = {
    10: ((101, 137, 101), .79),
    20: ((137, 151, 116), .60),
    30: ((161, 172, 137), .48),
    40: ((162, 169, 130), .55),
    60: ((176, 165, 150), .63),
    90: ((115, 148, 118), .54),
}


def coverage(mask, size, feather=.45):
    area = Image.fromarray(np.uint8(mask) * 255)
    area = area.resize(size, Image.Resampling.BOX).filter(ImageFilter.GaussianBlur(feather))
    return np.asarray(area, dtype=np.float32) / 255


def pigments(cover, size):
    width, height = size
    rgb = np.zeros((height, width, 3), np.float32)
    alpha = np.zeros((height, width), np.float32)
    for code, (color, strength) in PIGMENT.items():
        weight = coverage(cover == code, size) * strength
        alpha += weight
        rgb += weight[:, :, None] * color
    return rgb / np.maximum(alpha[:, :, None], .0001), alpha


def rgba(rgb, alpha):
    return Image.fromarray(np.uint8(np.round(np.dstack((rgb, alpha * 255)))))
