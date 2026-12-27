import os
import numpy as np
from PIL import Image

W, H = 1024, 512
TOP = 2.4


def noise(rng, x, y, cells_x, cells_y):
    grid = rng.random((cells_y + 1, cells_x))
    gx, gy = x * cells_x, y * cells_y
    ix, iy = np.floor(gx).astype(int), np.clip(np.floor(gy).astype(int), 0, cells_y - 1)
    fx, fy = gx - ix, gy - iy
    fx, fy = fx * fx * (3 - 2 * fx), fy * fy * (3 - 2 * fy)
    a, b = grid[iy, ix % cells_x], grid[iy, (ix + 1) % cells_x]
    c, d = grid[iy + 1, ix % cells_x], grid[iy + 1, (ix + 1) % cells_x]
    return (a * (1 - fx) + b * fx) * (1 - fy) + (c * (1 - fx) + d * fx) * fy


def evening():
    rng = np.random.default_rng(4)
    u = (np.arange(W) + .5) / W
    v = (np.arange(H) + .5) / H
    u, v = np.meshgrid(u, v)
    turn, lift = (u - .5) * 2 * np.pi, (v - .5) * np.pi
    x, y, z = -np.cos(turn) * np.cos(lift), np.sin(turn) * np.cos(lift), np.sin(lift)
    up = np.clip(z, 0, 1)[..., None]
    zenith, middle, low = np.array([.045, .085, .30]), np.array([.10, .18, .52]), np.array([.30, .30, .66])
    sky = np.where(up < .35, low + (middle - low) * (up / .35) ** .7, middle + (zenith - middle) * np.clip((up - .35) / .65, 0, 1))
    toward = np.clip((x * .96 - y * .28), 0, 1)
    glow = (toward ** 2.2 * np.exp(-np.clip(z, 0, 1) * 6.5))[..., None]
    sky = sky + glow * np.array([1.45, .62, .30])
    cloud = sum(noise(rng, u, v, 6 * 2 ** o, 14 * 2 ** o) * .5 ** (o + 1) for o in range(5))
    bank = np.clip((cloud - .50) * 5, 0, 1) * np.clip(z * 9, 0, 1) * np.clip(1.25 - z * 1.7, 0, 1)
    tint = np.array([.20, .22, .46]) + (toward ** 1.5 * np.exp(-np.clip(z, 0, 1) * 3))[..., None] * np.array([1.5, .72, .5])
    sky = sky * (1 - .62 * bank[..., None]) + tint * .62 * bank[..., None]
    ground = np.array([.035, .045, .12]) + np.exp(z[..., None] * 14) * np.array([.12, .10, .20])
    sky = np.where(z[..., None] > 0, sky, ground)
    row = (z > .004) & (z < .05)
    lights = rng.random((H, W)) > .93
    warm = np.stack([np.ones((H, W)), rng.uniform(.5, .8, (H, W)), rng.uniform(.2, .55, (H, W))], -1)
    return (sky + (row & lights)[..., None] * warm * 1.5).astype(np.float32)


def measured(sky):
    v = (np.arange(H) + .5) / H
    lift = (v - .5) * np.pi
    weight = np.clip(np.sin(lift), 0, 1) * np.cos(lift)
    return (sky.mean(1) * weight[:, None]).sum(0) / weight.sum()


if __name__ == '__main__':
    os.makedirs('raw', exist_ok=True)
    sky = evening()
    print('average light from above', measured(sky))
    small = sky.reshape(H // 2, 2, W // 2, 2, 3).mean((1, 3))[::-1]
    Image.fromarray((np.sqrt(np.clip(small / TOP, 0, 1)) * 255).round().astype(np.uint8)).save('raw/sky.png')
