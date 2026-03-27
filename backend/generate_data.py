import pandas as pd
import random

data = []

for _ in range(1000):
    heart_rate = random.randint(60, 150)
    resp = random.randint(12, 40)
    bp = random.randint(80, 160)

    # base medical logic
    if heart_rate > 120 or resp > 30 or bp < 90:
        label = "Immediate"
    elif heart_rate > 90 or resp > 20:
        label = "Delayed"
    else:
        label = "Minor"

    # 🔥 ADD NOISE (IMPORTANT)
    if random.random() < 0.1:
        label = random.choice(["Immediate", "Delayed", "Minor"])

    data.append([heart_rate, resp, bp, label])

df = pd.DataFrame(data, columns=["heart_rate", "resp", "bp", "label"])
df.to_csv("data.csv", index=False)

print("✅ Dataset created with 1000 rows!")