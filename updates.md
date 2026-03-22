# RecommendMe - Planned Improvements

## Current Weaknesses

1. **`all-MiniLM-L6-v2` is a general-purpose sentence encoder** -- it understands that "Kanye West" and "Kanye" are related text, but it has no concept of what Kanye *sounds like*. It's treating artist/genre/track names as English sentences, not as music entities. So "The Beatles" and "The Rolling Stones" aren't close in that embedding space unless the words happen to be similar.

2. **PCA from 92 -> 30 dims is brutal** -- compressing 4 separate 20-dim text embeddings + 12 audio features into 30 dimensions. A lot of the nuance between, say, two similar indie artists gets flattened out.

3. **The text embeddings and audio features live in fundamentally different spaces** -- concatenating them and then PCA'ing assumes they're linearly related, which they're not really. A weighted concat is better than nothing, but it's still a crude fusion.

4. **No query-time embedding** -- the FastAPI `/embed` endpoint exists but isn't used. Right now, Gemini generates SQL that averages existing vectors (e.g., "average of all Kanye songs"), which works for artist/genre lookups but completely fails for abstract queries like "chill lo-fi for studying" or "aggressive workout music" because there's no way to embed that *concept* into the vector space.

## Improvements (Ordered by Impact)

### 1. Use a music-specific embedding model
Something like CLAP (Contrastive Language-Audio Pretraining) or Spotify's own track embeddings (if accessible via API). These actually understand the *sonic relationships* between songs, not just text similarity.

### 2. Increase vector dimensionality
pgvector handles 128 or even 256 dims just fine with HNSW indexing. Going from 30 to 128 would retain way more information.

### 3. Enable query-time embedding
Instead of relying on Gemini to generate SQL that averages existing vectors, embed the user's query at request time and search against that. This is what makes "chill vibes for a rainy day" type queries work.

### 4. Switch from IVFFlat to HNSW indexing
More accurate for approximate nearest neighbor search and doesn't require the `SET ivfflat.probes` tuning that Gemini has to remember to include.

### 5. Separate the concerns
Use Gemini for *intent parsing* (is this an artist query? a mood query? a "songs like X" query?) and then route to different search strategies, rather than having it generate raw SQL.
