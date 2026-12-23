using System.Collections.Generic; using UnityEngine;
namespace Kolobok.Systems
{
    public sealed class InventorySystem : MonoBehaviour
    {
        public static InventorySystem Instance { get; private set; }
        private readonly List<Data.ItemData> items = new();
        public IReadOnlyList<Data.ItemData> Items => items;
        private void Awake() { if (Instance != null && Instance != this) Destroy(gameObject); else Instance = this; DontDestroyOnLoad(gameObject); }
        public void Add(Data.ItemData item) { items.Add(item); Core.GameEvents.RaiseItemPicked(item.id); }
        public void Remove(Data.ItemData item) => items.Remove(item);
        public bool Has(string id) => items.Exists(i => i.id == id);
    }
}
