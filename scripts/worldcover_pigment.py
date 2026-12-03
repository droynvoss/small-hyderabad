"""Shared terrain palette for ESA WorldCover 2021 v200 (CC BY 4.0)."""
import numpy as np
from PIL import Image, ImageFilter

SOURCE = "https://esa-worldcover.s3.eu-central-1.amazonaws.com/v200/2021/map/ESA_WorldCover_10m_2021_v200_N15E078_Map.tif"
PAPER = (193, 205, 178)
PIGMENT = {
    10: ((123, 148, 112), .67),
    20: ((156, 161, 119), .58),
    30: ((167, 177, 133), .44),
    40: ((178, 179, 128), .53),
    60: ((182, 163, 138), .57),
    90: ((140, 159, 124), .43),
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
