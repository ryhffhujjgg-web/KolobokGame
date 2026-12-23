#if UNITY_EDITOR
using UnityEngine;
using UnityEditor;

namespace Kolobok.Editor
{
    /// <summary>
    /// Заменяет примитивные деревья на префабы из папки Assets/Models/Trees.
    /// Меню: Kolobok/Replace Trees with Models
    /// </summary>
    public static class TreeReplacer
    {
        [MenuItem("Kolobok/Replace Trees with Models")]
        public static void Replace()
        {
            string treeFolder = "Assets/Models/Trees";
            if (!AssetDatabase.IsValidFolder(treeFolder))
            {
                Debug.LogWarning($"Folder {treeFolder} not found. Create it and put tree prefabs there.");
                System.IO.Directory.CreateDirectory(treeFolder);
                AssetDatabase.Refresh();
                return;
            }

            string[] prefabGuids = AssetDatabase.FindAssets("t:Prefab", new[] { treeFolder });
            if (prefabGuids.Length == 0)
            {
                Debug.LogWarning("No tree prefabs found in " + treeFolder);
                return;
            }

            GameObject[] primitives = GameObject.FindGameObjectsWithTag("Untagged");
            int replaced = 0;
            foreach (var go in primitives)
            {
                if (!go.name.StartsWith("Tree_")) continue;

                // Выбираем случайный префаб
                string guid = prefabGuids[Random.Range(0, prefabGuids.Length)];
                string path = AssetDatabase.GUIDToAssetPath(guid);
                GameObject prefab = AssetDatabase.LoadAssetAtPath<GameObject>(path);
                if (prefab == null) continue;

                Vector3 pos = go.transform.position;
                Quaternion rot = Quaternion.Euler(0, Random.Range(0f, 360f), 0);
                float scale = Random.Range(0.8f, 1.3f);

                GameObject newTree = PrefabUtility.InstantiatePrefab(prefab) as GameObject;
                newTree.transform.position = pos;
                newTree.transform.rotation = rot;
                newTree.transform.localScale = Vector3.one * scale;
                newTree.name = $"Tree_{replaced}";

                Object.DestroyImmediate(go);
                replaced++;
            }

            Debug.Log($"Replaced {replaced} primitive trees with models.");
        }
    }
}
#endif
