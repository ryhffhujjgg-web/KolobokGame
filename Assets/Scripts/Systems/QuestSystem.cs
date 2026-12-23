using System.Collections.Generic; using UnityEngine;
namespace Kolobok.Systems
{
    [System.Serializable] public class QuestProgress { public string questId; public int progress; public bool completed; }
    public sealed class QuestSystem : MonoBehaviour
    {
        public static QuestSystem Instance { get; private set; }
        private readonly Dictionary<string, QuestProgress> progress = new();
        private void Awake() { if (Instance != null && Instance != this) Destroy(gameObject); else Instance = this; DontDestroyOnLoad(gameObject); }
        public void StartQuest(Data.QuestData q) { if (!progress.ContainsKey(q.id)) progress[q.id] = new QuestProgress{questId=q.id}; Core.GameEvents.RaiseQuestUpdated(q.id); }
        public void AddProgress(string questId, int amount)
        {
            if (!progress.TryGetValue(questId, out var p)) return;
            p.progress += amount;
            Core.GameEvents.RaiseQuestUpdated(questId);
        }
        public void CompleteQuest(string questId)
        {
            if (progress.TryGetValue(questId, out var p)) { p.completed = true; Core.GameEvents.RaiseQuestUpdated(questId); }
        }
        public QuestProgress Get(string id) => progress.TryGetValue(id, out var p) ? p : null;
        public IEnumerable<QuestProgress> All => progress.Values;
    }
}
