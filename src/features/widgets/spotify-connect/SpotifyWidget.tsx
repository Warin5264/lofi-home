// ======================================
// =========Code ส่วนของ Import & Constants ===============
// ======================================
import React, { useState } from 'react';
import { Disc3, Play, Pause, SkipBack, SkipForward, Link2, RotateCcw } from 'lucide-react';
import { useDashboard } from '../../../context/DashboardContext';
import styles from './SpotifyWidget.module.css';

const SPOTIFY_DEVICES = [
  'studio_monitors',
  'macbook-pro-m3',
  'iphone-16-pro',
  'living_room_sonos',
];

const formatSeconds = (sec: number): string => {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s < 10 ? '0' : ''}${s}`;
};

// ======================================
// =========Code ส่วนของ SpotifyWidget Component ===============
// ======================================
export const SpotifyWidget: React.FC = () => {
  const {
    currentTrack,
    isAudioPlaying,
    audioElapsed,
    toggleAudioPlay,
    setAudioPlaying,
    skipAudioTrack,
    scrubAudio,
    showToast,
    appendTerminalLog,
  } = useDashboard();

  const [deviceIdx, setDeviceIdx] = useState<number>(0);
  const [showUriForm, setShowUriForm] = useState<boolean>(false);
  const [uriInput, setUriInput] = useState<string>('');
  const [embedUrl, setEmbedUrl] = useState<string | null>(null);

  const progressPct = Math.min(
    100,
    (audioElapsed / currentTrack.duration) * 100
  );

  // ======================================
  // =========Code ส่วนของ Handlers ===============
  // ======================================
  const handleCycleDevice = () => {
    const next = (deviceIdx + 1) % SPOTIFY_DEVICES.length;
    const name = SPOTIFY_DEVICES[next];
    setDeviceIdx(next);
    appendTerminalLog(`spotify-connect: transferred playback -> ${name}`, 'spotify');
    showToast(`Spotify Connect: ${name}`);
  };

  const handleScrubClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = (e.clientX - rect.left) / rect.width;
    scrubAudio(ratio);
  };

  const handleLoadEmbed = (e: React.FormEvent) => {
    e.preventDefault();
    const raw = uriInput.trim();
    if (!raw) return;

    const match =
      raw.match(/(track|playlist|album)\/([a-zA-Z0-9]+)/) ||
      raw.match(/spotify:(track|playlist|album):([a-zA-Z0-9]+)/);

    if (!match) {
      showToast('Invalid Spotify URL or URI');
      return;
    }

    if (isAudioPlaying) setAudioPlaying(false);
    const [, type, id] = match;
    setEmbedUrl(
      `https://open.spotify.com/embed/${type}/${id}?utm_source=generator&theme=0`
    );
    setShowUriForm(false);
    setUriInput('');
    appendTerminalLog(`spotify: loaded ${type}/${id}`, 'spotify');
    showToast('Loaded Spotify player');
  };

  const handleResetToSynth = () => {
    setEmbedUrl(null);
    showToast('Switched to Lofi Synth');
  };

  // ======================================
  // =========Code ส่วนของ Render UI (JSX) ===============
  // ======================================
  return (
    <div className={styles.wrapper}>
      {/* URI Toggle & Input */}
      <div className={styles.topUtilityRow}>
        <span className={styles.modeTag}>
          {embedUrl ? 'spotify.embed' : 'web.audio synth (rain + keys)'}
        </span>
        <div className={styles.utilityBtns}>
          {embedUrl && (
            <button
              type="button"
              onClick={handleResetToSynth}
              className={styles.uriBtn}
              title="กลับไปใช้ Lofi Synth ในตัว"
            >
              <RotateCcw size={11} />
              synth
            </button>
          )}
          <button
            type="button"
            onClick={() => setShowUriForm((prev) => !prev)}
            className={styles.uriBtn}
          >
            <Link2 size={11} />
            + uri
          </button>
        </div>
      </div>

      {showUriForm && (
        <form onSubmit={handleLoadEmbed} className={styles.uriForm}>
          <input
            type="text"
            value={uriInput}
            onChange={(e) => setUriInput(e.target.value)}
            placeholder="paste open.spotify.com/playlist/..."
            className={styles.uriInput}
          />
          <button type="submit" className={styles.uriSubmit}>
            load
          </button>
        </form>
      )}

      {/* Main Player or Real Spotify Iframe */}
      {embedUrl ? (
        <div className={styles.embedBox}>
          <iframe
            title="Spotify Embed Player"
            src={embedUrl}
            width="100%"
            height="80"
            frameBorder="0"
            allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
            loading="lazy"
          />
        </div>
      ) : (
        <div className={styles.playerSection}>
          <div className={styles.trackRow}>
            <div className={styles.trackLeft}>
              <div
                className={`${styles.vinylCover} ${
                  isAudioPlaying ? styles.vinylSpinning : ''
                }`}
              >
                <Disc3 size={22} />
              </div>
              <div className={styles.trackMeta}>
                <div className={styles.trackTitle}>{currentTrack.title}</div>
                <div className={styles.trackArtist}>{currentTrack.artist}</div>
              </div>
            </div>

            <div className={styles.controlsRow}>
              <button
                type="button"
                onClick={() => skipAudioTrack(-1)}
                className={styles.iconBtn}
                title="Previous"
              >
                <SkipBack size={15} />
              </button>
              <button
                type="button"
                onClick={toggleAudioPlay}
                className={styles.playBtn}
                title="Play / Pause"
              >
                {isAudioPlaying ? <Pause size={16} /> : <Play size={16} />}
              </button>
              <button
                type="button"
                onClick={() => skipAudioTrack(1)}
                className={styles.iconBtn}
                title="Next"
              >
                <SkipForward size={15} />
              </button>
            </div>
          </div>

          <div className={styles.progressSection}>
            <div onClick={handleScrubClick} className={styles.progressTrack}>
              <div
                className={styles.progressFill}
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <div className={styles.timeRow}>
              <span>{formatSeconds(audioElapsed)}</span>
              <span>{formatSeconds(currentTrack.duration)}</span>
            </div>
          </div>
        </div>
      )}

      {/* Spotify Connect Footer */}
      <div className={styles.footerBar}>
        <button
          type="button"
          onClick={handleCycleDevice}
          className={styles.deviceBtn}
        >
          <span className={styles.deviceDot} />
          <span>{SPOTIFY_DEVICES[deviceIdx]}</span>
        </button>
        <span>{embedUrl ? 'embedded' : 'spotify api'}</span>
      </div>
    </div>
  );
};
