using UnityEngine;

namespace Kolobok.Systems
{
    /// <summary>
    /// Процедурная генерация лесной локации: terrain, деревья, вода, туман, постобработка.
    /// Меню: Kolobok/Generate Forest
    /// </summary>
    public static class ForestGenerator
    {
        [ContextMenu("Generate Forest")]
        public static void Generate()
        {
#if UNITY_EDITOR
            // Terrain
            GameObject terrainGO = new GameObject("Terrain");
            Terrain terrain = terrainGO.AddComponent<Terrain>();
            TerrainData td = new TerrainData();
            td.heightmapResolution = 513;
            td.size = new Vector3(200, 30, 200);
            terrain.terrainData = td;
            terrainGO.AddComponent<TerrainCollider>();

            // Высоты — холмистый ландшафт
            float[,] heights = new float[td.heightmapResolution, td.heightmapResolution];
            for (int y = 0; y < td.heightmapResolution; y++)
            {
                for (int x = 0; x < td.heightmapResolution; x++)
                {
                    float nx = (float)x / td.heightmapResolution;
                    float ny = (float)y / td.heightmapResolution;
                    float h = Mathf.PerlinNoise(nx * 4f, ny * 4f) * 0.3f
                            + Mathf.PerlinNoise(nx * 8f, ny * 8f) * 0.15f
                            + Mathf.PerlinNoise(nx * 16f, ny * 16f) * 0.05f;
                    heights[y, x] = h;
                }
            }
            td.SetHeights(0, 0, heights);

            // Текстуры terrain (трава + земля)
            TerrainLayer grass = new TerrainLayer();
            grass.diffuseTexture = CreateSolidTexture(new Color(0.3f, 0.55f, 0.2f));
            grass.tileSize = new Vector2(15, 15);
            TerrainLayer dirt = new TerrainLayer();
            dirt.diffuseTexture = CreateSolidTexture(new Color(0.45f, 0.35f, 0.2f));
            dirt.tileSize = new Vector2(10, 10);
            td.terrainLayers = new[] { grass, dirt };

            // Правила текстур по высоте
            float[,,] splatmap = new float[td.alphamapWidth, td.alphamapHeight, 2];
            for (int y = 0; y < td.alphamapHeight; y++)
            {
                for (int x = 0; x < td.alphamapWidth; x++)
                {
                    float h = td.GetHeight(
                        Mathf.RoundToInt((float)x / td.alphamapWidth * td.heightmapResolution),
                        Mathf.RoundToInt((float)y / td.alphamapHeight * td.heightmapResolution));
                    if (h < 5f)
                    {
                        splatmap[x, y, 0] = 1f; // трава
                    }
                    else
                    {
                        splatmap[x, y, 1] = 1f; // земля
                    }
                }
            }
            td.SetAlphamaps(0, 0, splatmap);

            // Деревья (простые цилиндры + сферы)
            int treeCount = 300;
            for (int i = 0; i < treeCount; i++)
            {
                float x = Random.Range(10f, 190f);
                float z = Random.Range(10f, 190f);
                float y = terrain.SampleHeight(new Vector3(x, 0, z));
                if (y < 3f || y > 20f) continue;

                GameObject tree = new GameObject($"Tree_{i}");
                tree.transform.position = new Vector3(x, y, z);

                // Ствол
                GameObject trunk = GameObject.CreatePrimitive(PrimitiveType.Cylinder);
                trunk.name = "Trunk";
                trunk.transform.SetParent(tree.transform, false);
                trunk.transform.localPosition = new Vector3(0, 2f, 0);
                trunk.transform.localScale = new Vector3(0.3f, 2f, 0.3f);
                trunk.GetComponent<Renderer>().material.color = new Color(0.4f, 0.25f, 0.1f);

                // Крона
                GameObject crown = GameObject.CreatePrimitive(PrimitiveType.Sphere);
                crown.name = "Crown";
                crown.transform.SetParent(tree.transform, false);
                crown.transform.localPosition = new Vector3(0, 5f, 0);
                crown.transform.localScale = new Vector3(3f, 2.5f, 3f);
                crown.GetComponent<Renderer>().material.color = new Color(0.15f, 0.45f, 0.15f);
            }

            // Вода (Plane)
            GameObject water = GameObject.CreatePrimitive(PrimitiveType.Plane);
            water.name = "Water";
            water.transform.position = new Vector3(100, 2f, 100);
            water.transform.localScale = new Vector3(20, 1, 20);
            var waterMat = new Material(Shader.Find("Universal Render Pipeline/Lit"));
            waterMat.color = new Color(0.1f, 0.3f, 0.6f, 0.7f);
            water.GetComponent<Renderer>().material = waterMat;

            // Освещение
            GameObject sun = new GameObject("Directional Light");
            var light = sun.AddComponent<Light>();
            light.type = LightType.Directional;
            light.color = new Color(1f, 0.86f, 0.68f);
            light.intensity = 1.25f;
            sun.transform.rotation = Quaternion.Euler(48f, -32f, 0f);

            // Туман
            RenderSettings.fog = true;
            RenderSettings.fogMode = FogMode.ExponentialSquared;
            RenderSettings.fogDensity = 0.008f;
            RenderSettings.fogColor = new Color(0.7f, 0.8f, 0.9f);

            // Ambient
            RenderSettings.ambientMode = UnityEngine.Rendering.AmbientMode.Trilight;
            RenderSettings.ambientSkyColor = new Color(0.5f, 0.6f, 0.8f);
            RenderSettings.ambientEquatorColor = new Color(0.4f, 0.45f, 0.4f);
            RenderSettings.ambientGroundColor = new Color(0.2f, 0.2f, 0.15f);

            Debug.Log("Forest generated successfully!");
#endif
        }

        private static Texture2D CreateSolidTexture(Color color)
        {
            Texture2D tex = new Texture2D(4, 4);
            Color[] pixels = new Color[16];
            for (int i = 0; i < 16; i++) pixels[i] = color;
            tex.SetPixels(pixels);
            tex.Apply();
            return tex;
        }
    }
}

#if UNITY_EDITOR
namespace Kolobok.Editor
{
    public static class ForestGeneratorMenu
    {
        [UnityEditor.MenuItem("Kolobok/Generate Forest")]
        public static void GenerateForest()
        {
            Kolobok.Systems.ForestGenerator.Generate();
        }
    }
}
#endif
