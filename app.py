import os
import numpy as np
from flask import Flask, render_template, request, jsonify
from sklearn.datasets import load_iris
from sklearn.model_selection import train_test_split
from sklearn.linear_model import LogisticRegression
from sklearn.neighbors import KNeighborsClassifier
from sklearn.tree import DecisionTreeClassifier
from sklearn.ensemble import RandomForestClassifier
from sklearn.svm import SVC
from sklearn.metrics import accuracy_score, f1_score, precision_score, recall_score

app = Flask(__name__)

def get_models():
    return {
        "Logistic Regression": LogisticRegression(max_iter=500),
        "KNN": KNeighborsClassifier(n_neighbors=5),
        "Decision Tree": DecisionTreeClassifier(random_state=42, max_depth=5),
        "Random Forest": RandomForestClassifier(random_state=42, n_estimators=50),
        "SVM": SVC(random_state=42)
    }

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/compare', methods=['POST'])
def compare_models():
    try:
        data_req = request.get_json()
        noise_level = float(data_req.get('noise_level', 0.8))
        selected_models = data_req.get('models', [])
        
        if not selected_models:
            return jsonify({"error": "No models selected"}), 400

        # Load data
        data = load_iris()
        X = data.data
        y = data.target

        # Add noise
        if noise_level > 0:
            np.random.seed(42)
            X = X + np.random.normal(0, noise_level, X.shape)

        X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.3, random_state=42)
        
        available_models = get_models()
        results = []

        for name in selected_models:
            if name in available_models:
                model = available_models[name]
                model.fit(X_train, y_train)
                y_pred = model.predict(X_test)
                
                acc = float(accuracy_score(y_test, y_pred))
                f1 = float(f1_score(y_test, y_pred, average='weighted'))
                precision = float(precision_score(y_test, y_pred, average='weighted', zero_division=0))
                recall = float(recall_score(y_test, y_pred, average='weighted', zero_division=0))
                
                results.append({
                    "Algorithm": name,
                    "Accuracy": acc,
                    "F1 Score": f1,
                    "Precision": precision,
                    "Recall": recall
                })

        return jsonify({"results": results})
    except Exception as e:
        return jsonify({"error": str(e)}), 500

if __name__ == '__main__':
    app.run(debug=True, port=5000)
