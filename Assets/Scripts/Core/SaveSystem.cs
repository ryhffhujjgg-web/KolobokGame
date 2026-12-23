using System.IO; using Newtonsoft.Json; using UnityEngine;
namespace Kolobok.Core
{
    public sealed class SaveSystem
    {
        private static string PathFor(int slot) =>
            Path.Combine(Application.persistentDataPath, $"save_{slot}.json");
        public static void Save(int slot, object data)
        {
            string json = JsonConvert.SerializeObject(data, Formatting.Indented);
            File.WriteAllText(PathFor(slot), json);
        }
        public static T Load<T>(int slot) where T : class
        {
            string p = PathFor(slot);
            if (!File.Exists(p)) return null;
            return JsonConvert.DeserializeObject<T>(File.ReadAllText(p));
        }
        public static bool Exists(int slot) => File.Exists(PathFor(slot));
        public static void Delete(int slot) { var p = PathFor(slot); if (File.Exists(p)) File.Delete(p); }
    }
    [System.Serializable]
    public class SaveData
    {
        public int slot; public int level; public int xp; public int hp; public int energy;
        public Vector3 position; public string sceneName;
        public System.Collections.Generic.List<string> inventory = new();
        public System.Collections.Generic.List<string> completedQuests = new();
        public System.Collections.Generic.Dictionary<string,int> questProgress = new();
    }
}
