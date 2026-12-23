#if UNITY_EDITOR
using UnityEngine;
using UnityEditor;
using System.IO;
using System.Net;

namespace Kolobok.Editor
{
    /// <summary>
    /// Скачивает Kenney Nature Kit и распаковывает в Assets/Models/Trees.
    /// Меню: Kolobok/Download Kenney Nature Kit
    /// </summary>
    public static class AssetDownloader
    {
        private const string KenneyUrl = "https://kenney.nl/assets/nature-kit";
        private const string DownloadDir = "Assets/Models/Trees";

        [MenuItem("Kolobok/Download Kenney Nature Kit")]
        public static void DownloadKenney()
        {
            if (!EditorUtility.DisplayDialog("Download Kenney Nature Kit",
                "This will open the Kenney download page in your browser. Download the ZIP manually and extract to Assets/Models/Trees/.\n\nContinue?", "Open Browser", "Cancel"))
                return;

            Application.OpenURL(KenneyUrl);
            System.IO.Directory.CreateDirectory(DownloadDir);
            AssetDatabase.Refresh();
            Debug.Log("Opened Kenney download page. Extract ZIP to " + DownloadDir);
        }

        [MenuItem("Kolobok/Download Quaternius Stylized Nature")]
        public static void DownloadQuaternius()
        {
            if (!EditorUtility.DisplayDialog("Download Quaternius",
                "This will open the Quaternius download page. Download and extract to Assets/Models/Trees/.\n\nContinue?", "Open Browser", "Cancel"))
                return;

            Application.OpenURL("https://quaternius.com/packs/stylizednaturemegakit.html");
            System.IO.Directory.CreateDirectory(DownloadDir);
            AssetDatabase.Refresh();
            Debug.Log("Opened Quaternius download page.");
        }
    }
}
#endif
