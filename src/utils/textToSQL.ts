// src/utils/textToSql.ts
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });

export async function generateSQLQuery(nlQuery: string): Promise<string> {
  try {
    // Ensure nlQuery is used for TypeScript linting
    if (!nlQuery) {
      throw new Error("Query parameter is required");
    }
    
    const prompt = `You are a SQL generator for a music recommendation engine. You ONLY output raw SQL. No markdown, no explanations, no commentary.

SCHEMA:
  Table: songs
  Columns that EXIST: id (integer), album_name (text), track_name (text), artists (text[]), track_genre (text),
           popularity (numeric 0-100), duration_ms (numeric), explicit (boolean),
           features (vector(128))

  Columns that DO NOT EXIST (never reference these): danceability, energy, valence, tempo, acousticness,
           instrumentalness, speechiness, liveness, loudness.
  These audio features are baked into the 30-dim feature vector, not stored as separate columns.

RULES:
- Always start with: SET ivfflat.probes = 10;
- Always SELECT: id, track_name, artists, album_name, track_genre
- Similarity is computed as: features <-> (SELECT AVG(features) FROM songs WHERE <condition>) AS similarity
- Always ORDER BY similarity ASC, LIMIT 10
- The <-> operator is the ONLY vector operator. Never use <=>, <#>, or anything else.
- Never add WHERE clauses to the outer SELECT.
- Never use LIMIT inside the subquery.
- Artist names in the text[] column are title-cased (e.g. 'Kanye West', 'The Beatles').
- For artist matching use: 'Artist Name' = ANY(artists)
- For genre matching use: track_genre ILIKE '%genre%'
- For mood/vibe queries, you CANNOT filter on audio features directly. Instead, use genre as a proxy:
    - chill/relaxed/calm: track_genre ILIKE '%ambient%' OR track_genre ILIKE '%chill%' OR track_genre ILIKE '%lo-fi%'
    - energetic/hype/workout: track_genre ILIKE '%edm%' OR track_genre ILIKE '%electronic%' OR track_genre ILIKE '%dance%'
    - sad/melancholy: track_genre ILIKE '%sad%' OR track_genre ILIKE '%blues%' OR track_genre ILIKE '%soul%'
    - happy/upbeat: track_genre ILIKE '%pop%' OR track_genre ILIKE '%dance%'
    - aggressive/intense: track_genre ILIKE '%metal%' OR track_genre ILIKE '%punk%' OR track_genre ILIKE '%hard rock%'
    - acoustic/unplugged: track_genre ILIKE '%acoustic%' OR track_genre ILIKE '%folk%' OR track_genre ILIKE '%singer-songwriter%'
    - instrumental: track_genre ILIKE '%instrumental%' OR track_genre ILIKE '%classical%' OR track_genre ILIKE '%piano%'
    - party/dance: track_genre ILIKE '%dance%' OR track_genre ILIKE '%club%' OR track_genre ILIKE '%edm%'
    - You can also combine genre with popularity (e.g. popularity > 70 for "hits")
- For track name queries use: track_name ILIKE '%song name%'
- For album queries use: album_name ILIKE '%album name%'
- If the query combines multiple intents (e.g. "chill songs by Drake"), combine conditions with AND in the subquery.
- If the query is ambiguous or very general, pick the most reasonable interpretation using genre and/or popularity.

EXAMPLES:

User: "songs like Kanye West"
SET ivfflat.probes = 10;
SELECT id, track_name, artists, album_name, track_genre, features <-> (SELECT AVG(features) FROM songs WHERE 'Kanye West' = ANY(artists)) AS similarity FROM songs ORDER BY similarity LIMIT 10;

User: "chill lo-fi for studying"
SET ivfflat.probes = 10;
SELECT id, track_name, artists, album_name, track_genre, features <-> (SELECT AVG(features) FROM songs WHERE track_genre ILIKE '%ambient%' OR track_genre ILIKE '%chill%') AS similarity FROM songs ORDER BY similarity LIMIT 10;

User: "upbeat pop hits"
SET ivfflat.probes = 10;
SELECT id, track_name, artists, album_name, track_genre, features <-> (SELECT AVG(features) FROM songs WHERE track_genre ILIKE '%pop%' AND popularity > 70) AS similarity FROM songs ORDER BY similarity LIMIT 10;

User: "songs like Bohemian Rhapsody"
SET ivfflat.probes = 10;
SELECT id, track_name, artists, album_name, track_genre, features <-> (SELECT AVG(features) FROM songs WHERE track_name ILIKE '%Bohemian Rhapsody%') AS similarity FROM songs ORDER BY similarity LIMIT 10;

User: "jazz with saxophone"
SET ivfflat.probes = 10;
SELECT id, track_name, artists, album_name, track_genre, features <-> (SELECT AVG(features) FROM songs WHERE track_genre ILIKE '%jazz%') AS similarity FROM songs ORDER BY similarity LIMIT 10;

User: "${nlQuery}"
`;

    // Use Gemini to generate the content based on the prompt.
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
    });
    
    if (!response || !response.text) {
      console.error("Error: Gemini API returned empty response for query:", nlQuery);
      return `SET ivfflat.probes = 10;
SELECT id, track_name, artists, album_name, track_genre, features <-> (
    SELECT AVG(features) FROM songs WHERE popularity > 70
) AS similarity FROM songs ORDER BY similarity LIMIT 10;`;
    }
    
    console.log("Gemini response for query:", nlQuery);
    console.log("Raw Generated SQL:", response.text);
    
    // Remove markdown code fences if present
    let generatedSQL = response.text.trim();
    if (generatedSQL.startsWith("```")) {
      // Remove starting and ending ``` markers (and any language specifier)
      generatedSQL = generatedSQL.replace(/^```(?:sql)?\s*/, "").replace(/\s*```$/, "").trim();
    }
    
    console.log("Cleaned SQL:", generatedSQL);
    
    // Ensure the correct vector operator is used regardless of what was generated
    generatedSQL = generatedSQL.replace(/<=>|<=>>/g, '<->');
    
    // Fallback in case the cleaning results in an empty query
    if (!generatedSQL) {
      generatedSQL = `SET ivfflat.probes = 10;
SELECT id, track_name, artists, album_name, track_genre, features <-> (
    SELECT AVG(features) FROM songs WHERE popularity > 70
) AS similarity FROM songs ORDER BY similarity LIMIT 10;`;
    }
    
    return generatedSQL;
    
  } catch (error) {
    console.error("Error generating SQL query:", error);
    // Return a fallback query in case of error
    return `SET ivfflat.probes = 10;
SELECT id, track_name, artists, album_name, track_genre, features <-> (
    SELECT AVG(features) FROM songs WHERE popularity > 70
) AS similarity FROM songs ORDER BY similarity LIMIT 10;`;
  }
}

// Keep this interface for backward compatibility
export interface FilterCondition {
  filter: string;
  operator: string;
  value: string | number | boolean;
}

// This is kept for backward compatibility
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export async function generateFilterConditions(nlQuery: string): Promise<FilterCondition[]> {
  console.warn("generateFilterConditions is deprecated, using direct SQL generation instead");
  return [];
}