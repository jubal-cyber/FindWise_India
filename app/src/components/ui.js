import React, { useState } from 'react';
import { View, Text, Pressable, Modal, ScrollView, ActivityIndicator, Image, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Path, Circle, Rect, Ellipse, G } from 'react-native-svg';
import { colors, serif } from '../theme';
import productImages from '../productImages';

/* ---------- layout ---------- */
export const Screen = ({ children, edges = ['top'] }) => (
  <SafeAreaView edges={edges} className="flex-1 bg-paper">{children}</SafeAreaView>
);

export const Header = ({ right }) => (
  <View className="flex-row items-center justify-between px-5 pt-3 pb-2">
    <Text style={serif} className="text-[22px] font-bold text-ink">FindWise<Text className="text-teal"> India</Text></Text>
    {right}
  </View>
);

export const Pill = ({ children, tone = 'teal' }) => (
  <View className={`rounded-full border-2 border-ink px-3 py-1 ${tone === 'teal' ? 'bg-tint' : 'bg-card'}`}>
    <Text className="text-[12px] font-bold text-ink">{children}</Text>
  </View>
);

export const Card = ({ children, tone = 'plain', className = '' }) => {
  const t = { plain: 'bg-card border-ink', ok: 'bg-tint border-teal', bad: 'bg-dangertint border-danger' }[tone];
  return <View className={`rounded-[20px] border-2 p-4 ${t} ${className}`}>{children}</View>;
};

export const H = ({ children, className = '' }) => (
  <Text style={serif} className={`text-[20px] font-bold text-ink ${className}`}>{children}</Text>
);

export const Body = ({ children, className = '' }) => (
  <Text className={`text-[14px] leading-5 text-mute ${className}`}>{children}</Text>
);

/* ---------- controls ---------- */
export const Btn = ({ title, onPress, disabled, loading, variant = 'primary', className = '' }) => {
  const v = variant === 'primary' ? 'bg-teal border-ink' : 'bg-card border-ink';
  const tc = variant === 'primary' ? 'text-white' : 'text-ink';
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      className={`h-[54px] flex-row items-center justify-center rounded-[16px] border-2 ${v} ${disabled ? 'opacity-50' : 'active:opacity-80'} ${className}`}
    >
      {loading ? <ActivityIndicator color={variant === 'primary' ? '#fff' : colors.ink} /> : <Text className={`text-[16px] font-bold ${tc}`}>{title}</Text>}
    </Pressable>
  );
};

export const Field = ({ label, optional, ...props }) => (
  <View className="mb-4">
    <Text className="mb-1.5 text-[13px] font-bold text-ink">{label}{optional ? <Text className="font-normal text-mute"> (optional)</Text> : null}</Text>
    <TextInput placeholderTextColor="#8AA0A6" className="h-[50px] rounded-[14px] border-2 border-ink bg-card px-4 text-[15px] text-ink" {...props} />
  </View>
);

export function Select({ label, optional, value, options, onChange, placeholder = 'Select' }) {
  const [open, setOpen] = useState(false);
  return (
    <View className="mb-4">
      <Text className="mb-1.5 text-[13px] font-bold text-ink">{label}{optional ? <Text className="font-normal text-mute"> (optional)</Text> : null}</Text>
      <Pressable onPress={() => setOpen(true)} className="h-[50px] flex-row items-center justify-between rounded-[14px] border-2 border-ink bg-card px-4">
        <Text className={`text-[15px] ${value ? 'text-ink' : 'text-[#8AA0A6]'}`}>{value || placeholder}</Text>
        <Icon name="chevron" size={18} />
      </Pressable>
      <Modal transparent animationType="fade" visible={open} onRequestClose={() => setOpen(false)}>
        <Pressable className="flex-1 justify-end bg-black/40" onPress={() => setOpen(false)}>
          <View className="rounded-t-[26px] border-2 border-b-0 border-ink bg-paper p-5 pb-8">
            <H className="mb-3">{label}</H>
            <ScrollView style={{ maxHeight: 360 }}>
              {options.map((o) => (
                <Pressable key={o} onPress={() => { onChange(o); setOpen(false); }}
                  className={`mb-2 h-[48px] justify-center rounded-[14px] border-2 px-4 ${o === value ? 'border-teal bg-tint' : 'border-ink bg-card'}`}>
                  <Text className="text-[15px] font-bold text-ink">{o}</Text>
                </Pressable>
              ))}
              {optional ? (
                <Pressable onPress={() => { onChange(''); setOpen(false); }} className="h-[48px] justify-center rounded-[14px] border-2 border-ink bg-card px-4">
                  <Text className="text-[15px] text-mute">None</Text>
                </Pressable>
              ) : null}
            </ScrollView>
          </View>
        </Pressable>
      </Modal>
    </View>
  );
}

/* ---------- tags ---------- */
export const Tag = ({ children, tone }) => {
  const t = {
    danger: 'bg-danger border-danger', // user's allergen / restricted
    warn: 'bg-[#FFF3D1] border-sun',   // other allergens present
    ok: 'bg-tint border-teal',
  }[tone];
  const c = tone === 'danger' ? 'text-white' : 'text-ink';
  return (
    <View className={`mb-1 rounded-full border px-2.5 py-0.5 ${t}`}>
      <Text className={`text-[11px] font-bold ${c}`}>{children}</Text>
    </View>
  );
};

export const LevelBadge = ({ level }) => {
  const map = {
    contains: ['danger', 'Contains'], may: ['warn', 'May contain'], unclear: ['warn', 'Unclear'], none: ['ok', 'Not declared'],
  };
  const [tone, text] = map[level] || map.none;
  return <Tag tone={tone}>{text}</Tag>;
};

/* ---------- product image (bundled, used as supplied) ---------- */
// The supplied screenshots are 720x1600 with the pack centred vertically (measured for all 9; the tallest pack
// spans ~61% of the height). The tile is sized in exact pixels and shows the central 62% band of the image,
// so every pack is fully visible in a centred crop. The white image background blends into the white tile.
const SHOT_RATIO = 720 / 1600;
const VISIBLE_BAND = 0.62;
export const ProductImage = ({ slug, width, aspect = 1, className = '' }) => {
  const height = Math.round(width / aspect);
  const imgH = height / VISIBLE_BAND;
  const imgW = imgH * SHOT_RATIO;
  return (
    <View style={{ width, height }} className={`overflow-hidden rounded-[16px] border-2 border-ink bg-white ${className}`}>
      {productImages[slug] ? (
        <Image
          source={productImages[slug]}
          resizeMode="cover"
          style={{ position: 'absolute', width: imgW, height: imgH, left: (width - imgW) / 2, top: -(imgH - height) / 2 }}
        />
      ) : null}
    </View>
  );
};

/* ---------- icons ---------- */
export function Icon({ name, size = 24, color = colors.ink }) {
  const p = { stroke: color, strokeWidth: 2, fill: 'none', strokeLinecap: 'round', strokeLinejoin: 'round' };
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {name === 'camera' && (<><Path {...p} d="M4 8h3l1.5-2h7L17 8h3v11H4z" /><Circle {...p} cx="12" cy="13" r="3.5" /></>)}
      {name === 'search' && (<><Circle {...p} cx="11" cy="11" r="6.5" /><Path {...p} d="M16 16l4.5 4.5" /></>)}
      {name === 'explore' && (<><Circle {...p} cx="12" cy="12" r="9" /><Path {...p} d="M15.5 8.5l-2 5-5 2 2-5z" /></>)}
      {name === 'bowl' && (<><Path {...p} d="M3.5 11h17a8.5 8.5 0 0 1-17 0z" /><Path {...p} d="M9 7c0-1.5 1-1.5 1-3M14 7c0-1.5 1-1.5 1-3" /></>)}
      {name === 'gear' && (<><Circle {...p} cx="12" cy="12" r="3" /><Path {...p} d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1" /></>)}
      {name === 'chevron' && <Path {...p} d="M6 9l6 6 6-6" />}
      {name === 'back' && <Path {...p} d="M15 5l-7 7 7 7" />}
      {name === 'close' && <Path {...p} d="M6 6l12 12M18 6L6 18" />}
      {name === 'lock' && (<><Rect {...p} x="5" y="11" width="14" height="9" rx="2" /><Path {...p} d="M8 11V8a4 4 0 0 1 8 0v3" /></>)}
    </Svg>
  );
}

/* ---------- illustrations (flat shapes from the templates; no SVG filters) ---------- */
export function ArtScan({ height = 150 }) {
  return (
    <Svg width="100%" height={height} viewBox="0 0 360 170">
      <Rect x="0" y="0" width="360" height="170" rx="22" fill={colors.tint} />
      <Rect x="110" y="26" width="140" height="118" rx="14" fill={colors.card} stroke={colors.ink} strokeWidth="3" />
      <Rect x="126" y="48" width="108" height="9" rx="4" fill={colors.tint} />
      <Rect x="126" y="68" width="84" height="9" rx="4" fill={colors.tint} />
      <Rect x="126" y="88" width="98" height="9" rx="4" fill={colors.tint} />
      <Rect x="126" y="108" width="62" height="9" rx="4" fill={colors.tint} />
      <Path d="M96 52V36a8 8 0 0 1 8-8h16M264 52V36a8 8 0 0 0-8-8h-16M96 118v16a8 8 0 0 0 8 8h16M264 118v16a8 8 0 0 1-8 8h-16" stroke={colors.teal} strokeWidth="5" fill="none" strokeLinecap="round" />
      <Rect x="100" y="82" width="160" height="4" rx="2" fill={colors.sun} />
    </Svg>
  );
}

export function ArtBowl({ height = 130 }) {
  return (
    <Svg width="100%" height={height} viewBox="0 0 360 170">
      <Rect x="0" y="0" width="360" height="170" rx="22" fill={colors.tint} />
      <G>
        <Ellipse cx="180" cy="128" rx="92" ry="12" fill="#BFDCCF" />
        <Path d="M96 86h168a84 66 0 0 1-168 0z" fill={colors.card} stroke={colors.ink} strokeWidth="3" />
        <Circle cx="150" cy="72" r="16" fill={colors.sun} stroke={colors.ink} strokeWidth="3" />
        <Circle cx="190" cy="66" r="14" fill={colors.teal} stroke={colors.ink} strokeWidth="3" />
        <Circle cx="222" cy="76" r="11" fill={colors.danger} stroke={colors.ink} strokeWidth="3" />
        <Path d="M150 40c0-10 8-10 8-20M184 38c0-10 8-10 8-20" stroke={colors.teal} strokeWidth="4" fill="none" strokeLinecap="round" />
      </G>
    </Svg>
  );
}

/* ---------- bottom navigation ---------- */
const TABS = [
  ['home', 'Camera', 'camera'],
  ['search', 'Search', 'search'],
  ['explore', 'Explore', 'explore'],
  ['cuisine', 'Cuisine', 'bowl'],
  ['settings', 'Settings', 'gear'],
];

export const BottomNav = ({ active, onSelect }) => (
  <SafeAreaView edges={['bottom']} className="border-t-2 border-ink bg-card">
    <View className="h-[64px] flex-row">
      {TABS.map(([id, label, icon]) => {
        const on = id === active;
        return (
          <Pressable key={id} onPress={() => onSelect(id)} className="flex-1 items-center justify-center">
            <View className={`rounded-full px-4 py-1 ${on ? 'bg-tint' : ''}`}>
              <Icon name={icon} size={22} color={on ? colors.teal : colors.mute} />
            </View>
            <Text className={`mt-0.5 text-[11px] ${on ? 'font-bold text-teal' : 'text-mute'}`}>{label}</Text>
          </Pressable>
        );
      })}
    </View>
  </SafeAreaView>
);

export const BackBar = ({ title, onBack }) => (
  <View className="flex-row items-center px-3 pt-3 pb-2">
    <Pressable onPress={onBack} hitSlop={10} className="mr-1 h-10 w-10 items-center justify-center"><Icon name="back" /></Pressable>
    <H className="flex-1" >{title}</H>
  </View>
);
