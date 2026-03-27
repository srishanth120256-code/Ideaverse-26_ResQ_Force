import pandas as pd
import joblib

from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score

# 📊 Load dataset
data = pd.read_csv("data.csv")

# 🎯 Features and labels
X = data[["heart_rate", "resp", "bp"]]
y = data["label"]

# 🔀 Split data (80% train, 20% test)
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2)

# 🌳 Train Random Forest model
model = RandomForestClassifier(n_estimators=100)
model.fit(X_train, y_train)

# 📈 Evaluate model
y_pred = model.predict(X_test)
accuracy = accuracy_score(y_test, y_pred)

print("✅ Model trained successfully!")
print("📊 Accuracy:", accuracy)

# 💾 Save model
joblib.dump(model, "model.pkl")

print("💾 Model saved as model.pkl")