// How the widget looks. The pictures come ready from page/widget.js: here they only get the texts on top.
// iOS runs this function on its own, so it can't use anything declared outside of it.
import { HStack, Image, Spacer, Text, VStack, ZStack } from '@expo/ui/swift-ui';
import {
  aspectRatio,
  containerBackground,
  fixedSize,
  font,
  foregroundStyle,
  frame,
  lineLimit,
  minimumScaleFactor,
  padding,
  resizable,
  shadow,
  widgetAccentedRenderingMode,
} from '@expo/ui/swift-ui/modifiers';
import { createWidget } from 'expo-widgets';

function DayWidget(props, { widgetFamily }) {
  'widget';
  // Lock screen: one line above the clock, or a small rectangle below it. iOS picks the color.
  if (widgetFamily === 'accessoryInline')
    return (
      <Text modifiers={[containerBackground('#00000000', 'widget')]}>
        {[props.plan || 'Pixel Day', props.when].filter(Boolean).join(' · ')}
      </Text>
    );
  if (widgetFamily === 'accessoryRectangular')
    return (
      <VStack
        alignment="center"
        spacing={2}
        modifiers={[
          containerBackground('#00000000', 'widget'),
          frame({ maxWidth: 10000, maxHeight: 10000, alignment: 'bottom' }),
        ]}
      >
        {props.lock ? <Image uiImage={props.lock} modifiers={[resizable(), aspectRatio({ contentMode: 'fit' })]} /> : null}
        <HStack spacing={4}>
          <Text modifiers={[font({ size: 12, weight: 'semibold' }), lineLimit(1)]}>{props.plan || 'Open Pixel Day once'}</Text>
          {props.when ? <Text modifiers={[font({ size: 12 }), lineLimit(1), fixedSize()]}>{props.when}</Text> : null}
        </HStack>
      </VStack>
    );

  const small = widgetFamily === 'systemSmall';
  const large = widgetFamily === 'systemLarge';
  const picture = small ? props.small : large ? props.large : props.medium;
  const light = props.light || '#fbf6e2';
  const dark = props.dark || '#123a4a';
  const [title, body] = small ? [13, 11] : large ? [21, 15] : [16, 12];
  const text = (size, weight, lines) => [
    font({ size, weight }),
    foregroundStyle(light),
    shadow({ radius: 2, color: dark }),
    lineLimit(lines),
    minimumScaleFactor(0.8),
  ];

  return (
    <ZStack alignment="topLeading" modifiers={[containerBackground(dark, 'widget')]}>
      {picture ? <Image uiImage={picture} modifiers={[resizable(), widgetAccentedRenderingMode('fullColor')]} /> : null}
      <HStack
        alignment="top"
        spacing={8}
        modifiers={[padding({ all: small ? 12 : 16 }), frame({ maxWidth: 10000, maxHeight: 10000, alignment: 'topLeading' })]}
      >
        <VStack alignment="leading" spacing={1}>
          <Text modifiers={text(title, 'semibold', 1)}>{props.name || 'Pixel Day'}</Text>
          <Text modifiers={text(body, 'regular', small ? 2 : 1)}>{props.sub || 'Open the app once to draw your day'}</Text>
          {props.notice && !small ? <Text modifiers={text(body, 'semibold', 2)}>{props.notice}</Text> : null}
        </VStack>
        <Spacer minLength={0} />
        <VStack alignment="trailing" spacing={1}>
          {props.degrees ? <Text modifiers={text(title, 'semibold', 1)}>{props.degrees}</Text> : null}
          {props.rain ? (
            <HStack spacing={2}>
              <Image systemName="drop.fill" size={body - 2} color={light} />
              <Text modifiers={text(body, 'regular', 1)}>{props.rain}</Text>
            </HStack>
          ) : null}
        </VStack>
      </HStack>
    </ZStack>
  );
}

export default createWidget('DayWidget', DayWidget);
