using System; using UnityEngine;
namespace Kolobok.Core
{
    public static class GameEvents
    {
        public static event Action<GameState> StateChanged;
        public static event Action<int> PlayerDamaged, PlayerHealed, XpGained, LevelUp;
        public static event Action<string> QuestUpdated, ItemPicked;
        public static void RaiseStateChanged(GameState s) => StateChanged?.Invoke(s);
        public static void RaisePlayerDamaged(int a) => PlayerDamaged?.Invoke(a);
        public static void RaisePlayerHealed(int a) => PlayerHealed?.Invoke(a);
        public static void RaiseXpGained(int a) => XpGained?.Invoke(a);
        public static void RaiseLevelUp(int l) => LevelUp?.Invoke(l);
        public static void RaiseQuestUpdated(string id) => QuestUpdated?.Invoke(id);
        public static void RaiseItemPicked(string id) => ItemPicked?.Invoke(id);
    }
}
