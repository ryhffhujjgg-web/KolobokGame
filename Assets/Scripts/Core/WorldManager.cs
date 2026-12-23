using UnityEngine; using UnityEngine.SceneManagement;
namespace Kolobok.Core
{
    public sealed class WorldManager : MonoBehaviour
    {
        public static WorldManager Instance { get; private set; }
        [SerializeField] private string[] worldScenes;
        public int CurrentWorldIndex { get; private set; }
        private void Awake() { if (Instance != null && Instance != this) Destroy(gameObject); else Instance = this; }
        public void LoadWorld(int index)
        {
            if (index < 0 || index >= worldScenes.Length) return;
            CurrentWorldIndex = index;
            GameManager.Instance?.SetState(GameState.Loading);
            SceneManager.LoadScene(worldScenes[index]);
            GameManager.Instance?.SetState(GameState.Playing);
        }
        public string CurrentWorldName => (CurrentWorldIndex >= 0 && CurrentWorldIndex < worldScenes.Length) ? worldScenes[CurrentWorldIndex] : "";
    }
}
