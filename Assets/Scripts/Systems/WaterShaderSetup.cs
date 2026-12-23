using UnityEngine;
#if UNITY_EDITOR
using UnityEditor;
#endif

namespace Kolobok.Systems
{
    /// <summary>
    /// Создаёт материал воды с URP Lit shader, прозрачностью и анимацией.
    /// Меню: Kolobok/Setup Water
    /// </summary>
    public static class WaterShaderSetup
    {
#if UNITY_EDITOR
        [MenuItem("Kolobok/Setup Water")]
        public static void Setup()
        {
            string matPath = "Assets/Materials/Water.mat";
            System.IO.Directory.CreateDirectory("Assets/Materials");

            Shader shader = Shader.Find("Universal Render Pipeline/Lit");
            if (shader == null)
            {
                Debug.LogError("URP Lit shader not found. Make sure URP is set up.");
                return;
            }

            Material waterMat = new Material(shader);
            waterMat.name = "Water";

            // Цвет воды
            waterMat.color = new Color(0.1f, 0.35f, 0.6f, 0.75f);

            // Прозрачность
            waterMat.SetFloat("_Surface", 1f); // Transparent
            waterMat.SetFloat("_Blend", 0f);    // Alpha
            waterMat.SetFloat("_AlphaClip", 0f);
            waterMat.renderQueue = 3000;
            waterMat.EnableKeyword("_SURFACE_TYPE_TRANSPARENT");
            waterMat.EnableKeyword("_BLENDMODE_ALPHA");

            // Smoothness (вода должна быть глянцевой)
            waterMat.SetFloat("_Smoothness", 0.95f);
            waterMat.SetFloat("_Metallic", 0.0f);

            // Emission для свечения воды
            waterMat.EnableKeyword("_EMISSION");
            waterMat.SetColor("_EmissionColor", new Color(0.05f, 0.15f, 0.3f));

            AssetDatabase.CreateAsset(waterMat, matPath);
            AssetDatabase.SaveAssets();

            // Назначаем материал на объект Water в сцене
            GameObject water = GameObject.Find("Water");
            if (water != null)
            {
                water.GetComponent<Renderer>().material = waterMat;
                Debug.Log("Water material applied to Water object.");
            }
            else
            {
                Debug.LogWarning("Water object not found in scene. Material created at " + matPath);
            }

            Selection.activeObject = waterMat;
            EditorGUIUtility.PingObject(waterMat);
        }
#endif
    }
}
