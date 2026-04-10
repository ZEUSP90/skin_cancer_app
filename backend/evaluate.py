# save this as evaluate.py and run it
import numpy as np
import tensorflow as tf
from tensorflow import keras
from tensorflow.keras.preprocessing.image import ImageDataGenerator
from sklearn.metrics import classification_report, confusion_matrix
import matplotlib.pyplot as plt
import seaborn as sns

CLASS_CODES = ['akiec', 'bcc', 'bkl', 'df', 'mel', 'nv', 'vasc']

model = keras.models.load_model('best_model.h5')

# Point this to your HAM10000 val folder
val_datagen = ImageDataGenerator(rescale=1./255)
val_gen = val_datagen.flow_from_directory(
    'datatree/val',          # ← adjust path if different
    target_size=(224, 224),
    batch_size=32,
    class_mode='categorical',
    classes=CLASS_CODES,
    shuffle=False
)

preds        = model.predict(val_gen, verbose=1)
pred_classes = np.argmax(preds, axis=1)
true_classes = val_gen.classes

print(classification_report(true_classes, pred_classes, target_names=CLASS_CODES))

# Confusion matrix
cm = confusion_matrix(true_classes, pred_classes)
plt.figure(figsize=(10, 8))
sns.heatmap(cm, annot=True, fmt='d', cmap='Blues',
            xticklabels=CLASS_CODES, yticklabels=CLASS_CODES)
plt.title('Confusion Matrix')
plt.tight_layout()
plt.savefig('confusion_matrix.png', dpi=130)
plt.show()
