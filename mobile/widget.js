// Saves the pictures where the widget can read them and tells iOS when to show each one.
import { Directory, File } from 'expo-file-system';
import { widgetsDirectory } from 'expo-widgets';

import DayWidget from './widgets/DayWidget';

// pictures: { small, medium, large } in base64. Returns where each one is, or null if the widget isn't available.
export async function savePictures({ name, pictures }) {
  if (!widgetsDirectory) return null;
  const files = {};
  for (const [size, picture] of Object.entries(pictures)) {
    const file = new File(widgetsDirectory, `${name}-${size}.png`);
    await file.write(picture, { encoding: 'base64' });
    files[size] = file.uri;
  }
  return files;
}

export function showDays({ batch, entries }) {
  DayWidget.updateTimeline(entries.map((e) => ({ date: new Date(e.date), props: e.props })));
  // the pictures from before are no longer needed
  for (const file of new Directory(widgetsDirectory).list())
    if (file instanceof File && file.name.endsWith('.png') && !file.name.startsWith(`${batch}-`)) file.delete();
}
