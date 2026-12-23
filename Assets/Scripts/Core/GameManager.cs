using UnityEngine;
namespace Kolobok.Core
{
    public enum GameState { Boot, MainMenu, Loading, Playing, Paused, Cutscene, GameOver, Victory }
    public sealed class GameManager : MonoBehaviour
    {
        public static GameManager Instance { get; private set; }
        [SerializeField] private GameState initialState = GameState.Boot;
        public GameState State { get; private set; }
        private void Awake()
        {
            if (Instance != null && Instance != this) { Destroy(gameObject); return; }
            Instance = this; DontDestroyOnLoad(gameObject); State = initialState;
        }
        public void SetState(GameState state)
        {
            if (State == state) return;
            State = state; GameEvents.RaiseStateChanged(state);
        }
    }
}
