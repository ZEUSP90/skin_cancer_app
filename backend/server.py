import os
import numpy as np
import uvicorn
from fastapi import FastAPI, File, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from PIL import Image
import io

import tensorflow as tf
from tensorflow import keras

# ── Config ────────────────────────────────────────────────────────
CKPT_PATH  = os.path.join(os.path.dirname(__file__), "best_model.h5")
IMG_SIZE   = 224
PORT       = 8000

CLASS_NAMES = [
    "Actinic Keratosis",
    "Basal Cell Carcinoma",
    "Benign Keratosis",
    "Dermatofibroma",
    "Melanoma",
    "Melanocytic Nevus",
    "Vascular Lesions",
]

# ── Load Model ────────────────────────────────────────────────────
print("Loading model...")
model = keras.models.load_model(CKPT_PATH)
print(f"Model loaded from {CKPT_PATH}")
print(f"Output classes: {len(CLASS_NAMES)}")

# ── App ───────────────────────────────────────────────────────────
app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

def preprocess(image_bytes: bytes) -> np.ndarray:
    img = Image.open(io.BytesIO(image_bytes)).convert("RGB")
    img = img.resize((IMG_SIZE, IMG_SIZE))
    arr = np.array(img, dtype=np.float32) / 255.0
    return np.expand_dims(arr, axis=0)   # shape: (1, 224, 224, 3)

@app.get("/health")
def health():
    return {"status": "ok", "model": CKPT_PATH}

@app.post("/predict")
async def predict(file: UploadFile = File(...)):
    image_bytes = await file.read()
    tensor      = preprocess(image_bytes)
    probs       = model.predict(tensor, verbose=0)[0]   # shape: (7,)
    idx         = int(np.argmax(probs))

    return {
        "prediction":  CLASS_NAMES[idx],
        "confidence":  round(float(probs[idx]) * 100, 1),
        "all_probs": {
            CLASS_NAMES[i]: round(float(p) * 100, 1)
            for i, p in enumerate(probs)
        },
    }

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=PORT)
