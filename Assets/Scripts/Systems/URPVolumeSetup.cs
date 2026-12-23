using UnityEngine;
using UnityEngine.Rendering;
#if UNITY_EDITOR
using UnityEditor;
#endif

namespace Kolobok.Systems
{
    /// <summary>
    /// Создаёт Global Volume с URP Profile: Bloom, Color Adjustments, Fog override.
    /// Меню: Kolobok/Setup URP Volume
    /// </summary>
    public static class URPVolumeSetup
    {
#if UNITY_EDITOR
        [MenuItem("Kolobok/Setup URP Volume")]
        public static void Setup()
        {
            // Создаём Volume Profile
            string profilePath = "Assets/Settings/URP-PostProcessing.asset";
            System.IO.Directory.CreateDirectory("Assets/Settings");

            VolumeProfile profile = ScriptableObject.CreateInstance<VolumeProfile>();

            // Bloom
            var bloom = profile.Add<Bloom>(true);
            bloom.threshold.Override(0.9f);
            bloom.intensity.Override(0.6f);
            bloom.scatter.Override(0.7f);
            bloom.tint.Override(new Color(1f, 0.9f, 0.7f));
            bloom.clamp.Override(65472f);
            bloom.highQualityFiltering.Override(true);

            // Color Adjustments
            var colorAdj = profile.Add<ColorAdjustments>(true);
            colorAdj.postExposure.Override(0.1f);
            colorAdj.contrast.Override(15f);
            colorAdj.colorFilter.Override(new Color(1f, 0.95f, 0.9f));
            colorAdj.hueShift.Override(0f);
            colorAdj.saturation.Override(10f);

            // Fog override (URP Fog via Volume)
            var fog = profile.Add<Fog>(true);
            fog.enabled.Override(true);
            fog.mode.Override(FogMode.ExponentialSquared);
            fog.density.Override(0.008f);
            fog.color.Override(new Color(0.7f, 0.8f, 0.9f));

            // Tonemapping
            var tonemap = profile.Add<Tonemapping>(true);
            tonemap.mode.Override(TonemappingMode.ACES);

            // Vignette
            var vignette = profile.Add<Vignette>(true);
            vignette.intensity.Override(0.25f);
            vignette.smoothness.Override(0.3f);
            vignette.rounded.Override(true);

            // Сохраняем ассет
            AssetDatabase.CreateAsset(profile, profilePath);
            AssetDatabase.SaveAssets();

            // Создаём Global Volume GO
            GameObject volumeGO = new GameObject("Global Volume");
            var volume = volumeGO.AddComponent<Volume>();
            volume.isGlobal = true;
            volume.priority = 1;
            volume.profile = profile;

            Selection.activeGameObject = volumeGO;
            EditorGUIUtility.PingObject(volumeGO);

            Debug.Log("URP Volume created at " + profilePath);
        }
#endif
    }
}
