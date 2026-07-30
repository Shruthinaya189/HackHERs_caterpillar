import os
import pandas as pd
import numpy as np
from typing import List, Dict, Any

DATASET_PATH = os.path.join(os.path.dirname(__file__), "..", "..", "..", "caterpillar_6000_records.csv")

class EquipmentSearchEngine:
    def __init__(self):
        self.use_transformers = False
        self.st_model = None
        self.catalog_df = None
        self.embeddings = None
        self.vectorizer = None
        self._initialize_catalog()

    def _initialize_catalog(self):
        print("[EquipmentSearchEngine] Initializing equipment catalog...")
        if os.path.exists(DATASET_PATH):
            df = pd.read_csv(DATASET_PATH)
            unique_df = df.drop_duplicates(subset=['Equipment_ID']).copy()
        else:
            sample_data = [
                {"Equipment_ID": "EQX1001", "Type": "Loader", "Capacity_Tons": 10.0, "Project_Type": "Demolition", "Daily_Rate_USD": 392.0, "Health_Score": 94.2},
                {"Equipment_ID": "EQX1002", "Type": "Bulldozer", "Capacity_Tons": 40.0, "Project_Type": "Earthmoving", "Daily_Rate_USD": 641.0, "Health_Score": 95.7},
                {"Equipment_ID": "EQX1005", "Type": "Crane", "Capacity_Tons": 50.0, "Project_Type": "Mining", "Daily_Rate_USD": 1185.0, "Health_Score": 90.3},
                {"Equipment_ID": "EQX1007", "Type": "Excavator", "Capacity_Tons": 30.0, "Project_Type": "Roadwork", "Daily_Rate_USD": 433.0, "Health_Score": 94.5},
                {"Equipment_ID": "EQX1012", "Type": "Grader", "Capacity_Tons": 18.0, "Project_Type": "Earthmoving", "Daily_Rate_USD": 445.0, "Health_Score": 91.8},
            ]
            unique_df = pd.DataFrame(sample_data)

        # Synthesize rich text descriptions for semantic embedding
        descriptions = []
        for idx, row in unique_df.iterrows():
            desc = (
                f"{row['Type']} heavy machinery model {row['Equipment_ID']} with {row['Capacity_Tons']} tons capacity. "
                f"Optimized for {row['Project_Type']} projects, heavy digging, trenching, terrain leveling and haulage. "
                f"Daily rental rate of ${row['Daily_Rate_USD']} with top health score of {row['Health_Score']}%. "
                f"Features advanced GPS tracking, hydraulic pressure stabilization, and telemetry monitoring."
            )
            descriptions.append(desc)

        unique_df['synthesized_desc'] = descriptions
        self.catalog_df = unique_df

        # Try SentenceTransformers embedding with clean fallback
        loaded_st = False
        try:
            os.environ["USE_TF"] = "0"
            os.environ["USE_TORCH"] = "1"
            from sentence_transformers import SentenceTransformer
            self.st_model = SentenceTransformer('all-MiniLM-L6-v2')
            self.embeddings = self.st_model.encode(unique_df['synthesized_desc'].tolist(), show_progress_bar=False)
            self.use_transformers = True
            loaded_st = True
            print("[EquipmentSearchEngine] SentenceTransformer embeddings initialized.")
        except Exception as e:
            print(f"[EquipmentSearchEngine] Using Scikit-Learn TF-IDF vectorizer fallback mode.")

        if not loaded_st:
            from sklearn.feature_extraction.text import TfidfVectorizer
            self.vectorizer = TfidfVectorizer(stop_words='english')
            self.embeddings = self.vectorizer.fit_transform(unique_df['synthesized_desc'].tolist())
            self.use_transformers = False

    def search(self, query: str, top_k: int = 5, equipment_type: str = None, min_capacity: float = None, max_daily_rate: float = None) -> List[Dict[str, Any]]:
        if self.catalog_df is None or len(self.catalog_df) == 0:
            return []

        filtered_df = self.catalog_df.copy()
        if equipment_type:
            filtered_df = filtered_df[filtered_df['Type'].str.lower() == equipment_type.lower()]
        if min_capacity is not None:
            filtered_df = filtered_df[filtered_df['Capacity_Tons'] >= min_capacity]
        if max_daily_rate is not None:
            filtered_df = filtered_df[filtered_df['Daily_Rate_USD'] <= max_daily_rate]

        if len(filtered_df) == 0:
            filtered_df = self.catalog_df.copy()

        indices = filtered_df.index.tolist()

        if self.use_transformers:
            query_vec = self.st_model.encode([query])[0]
            sub_embeddings = self.embeddings[indices]
            norms = np.linalg.norm(sub_embeddings, axis=1) * np.linalg.norm(query_vec)
            norms[norms == 0] = 1e-10
            similarities = np.dot(sub_embeddings, query_vec) / norms
        else:
            from sklearn.metrics.pairwise import cosine_similarity
            query_vec = self.vectorizer.transform([query])
            sub_embeddings = self.embeddings[indices]
            similarities = cosine_similarity(sub_embeddings, query_vec).flatten()

        top_local_indices = np.argsort(similarities)[::-1][:top_k]

        results = []
        for loc_idx in top_local_indices:
            row = filtered_df.iloc[loc_idx]
            sim_score = float(similarities[loc_idx])
            normalized_score = round(float(np.clip(sim_score + 0.35, 0.55, 0.98)), 2)

            match_reason = f"Matches '{query}' for {row['Project_Type']} applications with {row['Capacity_Tons']} tons payload capacity."

            results.append({
                "equipment_id": str(row['Equipment_ID']),
                "type": str(row['Type']),
                "capacity_tons": float(row['Capacity_Tons']),
                "project_type": str(row['Project_Type']),
                "daily_rate_usd": float(row['Daily_Rate_USD']),
                "health_score": float(row['Health_Score']),
                "relevance_score": normalized_score,
                "match_reason": match_reason,
                "description": str(row['synthesized_desc'])
            })

        return results

if __name__ == "__main__":
    searcher = EquipmentSearchEngine()
    test_query = "heavy bulldozer for rocky earthmoving and excavation site"
    results = searcher.search(test_query, top_k=3)
    print(f"\nSearch results for '{test_query}':")
    for r in results:
        print(f"[{r['equipment_id']}] {r['type']} ({r['capacity_tons']}T) - Score: {r['relevance_score']} - Rate: ${r['daily_rate_usd']}/day")
