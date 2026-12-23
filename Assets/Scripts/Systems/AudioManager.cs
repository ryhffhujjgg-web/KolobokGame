using UnityEngine;
namespace Kolobok.Systems
{
    public sealed class AudioManager : MonoBehaviour
    {
        public static AudioManager Instance { get; private set; }
        [SerializeField] private AudioSource musicSource, sfxSource;
        [SerializeField] private AudioClip[] musicTracks;
        private void Awake() { if (Instance != null && Instance != this) Destroy(gameObject); else Instance = this; DontDestroyOnLoad(gameObject); }
        public void PlayMusic(int index) { if (musicSource == null || index < 0 || index >= musicTracks.Length) return; musicSource.clip = musicTracks[index]; musicSource.loop = true; musicSource.Play(); }
        public void StopMusic() => musicSource?.Stop();
        public void PlaySfx(AudioClip clip, float volume = 1f) => sfxSource?.PlayOneShot(clip, volume);
        public void SetMusicVolume(float v) { if (musicSource) musicSource.volume = v; }
        public void SetSfxVolume(float v) { if (sfxSource) sfxSource.volume = v; }
    }
}
