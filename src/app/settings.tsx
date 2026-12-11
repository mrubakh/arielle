import { router } from 'expo-router';
import { Pressable, ScrollView, Text, useWindowDimensions, View } from 'react-native';
import { useContentWidth } from '../lib/layout';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button, Card, Chip } from '../components/ui';
import { SpeakHandle, setVoiceVolumeLive, speak } from '../lib/narrator';
import { useEffect, useRef, useState } from 'react';
import { SETTINGS_PREVIEW } from '../lib/lines';
import { BACKGROUNDS, BackgroundKind, applyBackground, endBackgroundPreview, setBackgroundVolumeLive } from '../lib/ambience';
import { Slider } from '../components/Slider';
import { StravaCard } from '../components/StravaCard';
import { useSettings } from '../lib/storage';
import { NARRATION_VOICES } from '../data/narration';
import { colors, type } from '../theme';

export default function SettingsScreen() {
  const [s, update] = useSettings();
  const [testing, setTesting] = useState(false);
  /** The slider's position while a finger is on it, so the percentage follows live. */
  const [dragVol, setDragVol] = useState<number | null>(null);
  const [dragVoice, setDragVoice] = useState<number | null>(null);
  const test = useRef<SpeakHandle | undefined>(undefined);
  useEffect(
    () => () => {
      test.current?.stop();
      endBackgroundPreview();
    },
    [],
  );
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const w = useContentWidth();
  if (!s) return <View style={{ flex: 1, backgroundColor: colors.bg }} />;

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={{ paddingTop: insets.top + 8, paddingBottom: 60, alignItems: 'center' }}>
      <View style={{ width: w, paddingHorizontal: 20 }}>
        <Pressable accessibilityRole="button" accessibilityLabel="Back" onPress={() => router.back()} hitSlop={12} style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: colors.bgCard, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.line }}>
          <Text style={{ color: colors.text, fontSize: 22 }}>‹</Text>
        </Pressable>
        <Text style={[type.h1, { marginTop: 14 }]} accessibilityRole="header">
          Settings
        </Text>

        <Section title="Units">
          <Chip label="Miles" selected={s.units === 'mi'} onPress={() => update({ units: 'mi' })} />
          <Chip label="Kilometers" selected={s.units === 'km'} onPress={() => update({ units: 'km' })} />
        </Section>

        {NARRATION_VOICES.length > 1 && (
          <Section title="Narrator" note={`${NARRATION_VOICES.map((v) => `${v.label}: ${v.note.toLowerCase()}`).join('. ')}. Tap one to hear it.`}>
            {NARRATION_VOICES.map((v) => (
              <Chip
                key={v.id}
                label={v.label}
                selected={s.narrator === v.id}
                onPress={() => {
                  update({ narrator: v.id });
                  test.current?.stop();
                  setTesting(true);
                  test.current = speak(SETTINGS_PREVIEW, s.rate, () => setTesting(false), v.id);
                }}
              />
            ))}
          </Section>
        )}

        <Section title="Voice speed">
          <Chip label="Relaxed" selected={s.rate < 0.95} onPress={() => update({ rate: 0.88 })} />
          <Chip label="Normal" selected={s.rate >= 0.95 && s.rate <= 1.05} onPress={() => update({ rate: 1 })} />
          <Chip label="Quick" selected={s.rate > 1.05} onPress={() => update({ rate: 1.15 })} />
        </Section>

        <Section title="Story length" note="Auto picks the short or long version so each story ends before the next landmark.">
          <Chip label="Auto" selected={s.length === 'auto'} onPress={() => update({ length: 'auto' })} />
          <Chip label="Short" selected={s.length === 'short'} onPress={() => update({ length: 'short' })} />
          <Chip label="Long" selected={s.length === 'long'} onPress={() => update({ length: 'long' })} />
        </Section>

        <Section title="Background music" note="Plays under stories only, never on its own. Tap one to hear a short sample.">
          <Chip label="Off" selected={s.background === 'off'} onPress={() => {
              update({ background: 'off' });
              applyBackground('off', s.backgroundVolume);
            }} />
          {(Object.keys(BACKGROUNDS) as BackgroundKind[]).map((k) => (
            <Chip
              key={k}
              label={BACKGROUNDS[k].label}
              selected={s.background === k}
              onPress={() => {
                update({ background: k });
                applyBackground(k, s.backgroundVolume);
              }}
            />
          ))}
        </Section>
        <View style={{ marginTop: 26 }}>
          <Text style={[type.label, { marginBottom: 4 }]}>Volume</Text>
          <VolumeRow
            label="Voice"
            value={dragVoice ?? s.voiceVolume}
            onChange={(v) => {
              setDragVoice(v);
              setVoiceVolumeLive(v);
            }}
            onDone={(v) => {
              update({ voiceVolume: v });
              setDragVoice(null);
              if (!test.current || !testing) {
                setTesting(true);
                test.current = speak(SETTINGS_PREVIEW, s.rate, () => setTesting(false));
              }
            }}
          />
          {s.background !== 'off' && (
            <VolumeRow
              label="Music"
              value={dragVol ?? s.backgroundVolume}
              onChange={(v) => {
                setDragVol(v);
                setBackgroundVolumeLive(s.background, v);
              }}
              onDone={(v) => {
                update({ backgroundVolume: v });
                setDragVol(null);
              }}
            />
          )}
        </View>

        <Button
          kind="secondary"
          label={testing ? 'Stop the test' : 'Test the voice'}
          icon={testing ? '■' : '▶'}
          style={{ marginTop: 24 }}
          onPress={() => {
            if (testing) {
              test.current?.stop();
              return;
            }
            setTesting(true);
            test.current = speak(SETTINGS_PREVIEW, s.rate, () => setTesting(false));
          }}
        />

        <StravaCard units={s.units} />

        <Card style={{ marginTop: 28 }}>
          <Text style={type.h2}>About Arielle</Text>
          <Text style={[type.dim, { marginTop: 8 }]}>
            Built by a New York ultrarunner who wanted to know what he was running past. Route stories are written by hand. Explore Anywhere reads from Wikipedia.
          </Text>
          <Button kind="ghost" label="Replay the intro" style={{ marginTop: 8 }} onPress={() => { update({ onboarded: false }); router.replace('/onboarding'); }} />
        </Card>
      </View>
    </ScrollView>
  );
}

function VolumeRow({ label, value, onChange, onDone }: { label: string; value: number; onChange: (v: number) => void; onDone: (v: number) => void }) {
  return (
    <View style={{ marginTop: 10 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <Text style={[type.body, { fontWeight: '600' }]}>{label}</Text>
        <Text style={[type.body, { color: colors.textDim, fontVariant: ['tabular-nums'] }]}>{Math.round(value * 100)}%</Text>
      </View>
      <Slider label={`${label} volume`} value={value} onChange={onChange} onDone={onDone} />
    </View>
  );
}

function Section({ title, note, children }: { title: string; note?: string; children: React.ReactNode }) {
  return (
    <View style={{ marginTop: 26 }}>
      <Text style={[type.label, { marginBottom: 10 }]}>{title}</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>{children}</View>
      {!!note && <Text style={[type.dim, { fontSize: 13, marginTop: 8 }]}>{note}</Text>}
    </View>
  );
}
