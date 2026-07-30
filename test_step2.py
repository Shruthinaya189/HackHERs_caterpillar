"""
Step 2: Sentence Transformer Semantic Search Test
"""
import sys
sys.path.insert(0, r"e:\HackHERs_caterpillar\ai-services")

from module2_anomaly_search.models.sentence_transformer_search import EquipmentSearchEngine

print("=" * 65)
print("  STEP 2: Sentence Transformer Semantic Search")
print("=" * 65)

engine = EquipmentSearchEngine()
print(f"  Catalog size:      {len(engine.catalog_df)} unique equipment")
print(f"  Using Transformers: {engine.use_transformers}")
print(f"  Model:             {'all-MiniLM-L6-v2 (384-dim)' if engine.use_transformers else 'TF-IDF Fallback'}")
print(f"  Embeddings shape:  {engine.embeddings.shape}")

queries = [
    ("heavy bulldozer for rocky earthmoving", None, None, None),
    ("compact loader for demolition in tight urban space", None, None, None),
    ("large crane for mining with high capacity", "Crane", None, None),
    ("affordable excavator under 500 per day", None, None, 500.0),
]

for i, (query, eq_type, min_cap, max_rate) in enumerate(queries, 1):
    print(f"\n{'-' * 60}")
    print(f"  Query {i}: \"{query}\"")
    if eq_type:
        print(f"  Filter: type={eq_type}")
    if max_rate:
        print(f"  Filter: max_rate=${max_rate}/day")
    print(f"{'-' * 60}")

    results = engine.search(query, top_k=3, equipment_type=eq_type,
                            min_capacity=min_cap, max_daily_rate=max_rate)

    for j, r in enumerate(results, 1):
        print(f"  #{j}  [{r['equipment_id']}] {r['type']} ({r['capacity_tons']}T)")
        print(f"      Project: {r['project_type']}  |  Rate: ${r['daily_rate_usd']}/day  |  Health: {r['health_score']}%")
        print(f"      Relevance Score: {r['relevance_score']}")
        print(f"      Match Reason: {r['match_reason']}")

print(f"\n{'=' * 65}")
print("  STEP 2 COMPLETE")
print(f"{'=' * 65}")
