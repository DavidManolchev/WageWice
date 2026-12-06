import * as Location from 'expo-location';
import { Linking, Platform } from 'react-native';

export interface PlaceResult {
  latitude: number;
  longitude: number;
  name: string;
}

const POSITION_TIMEOUT_MS = 12000;

export function formatCoords(latitude: number, longitude: number) {
  return `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`;
}

async function describe(latitude: number, longitude: number) {
  try {
    const [address] = await Location.reverseGeocodeAsync({ latitude, longitude });
    if (address) {
      const place =
        address.name && address.name !== address.streetNumber
          ? address.name
          : [address.street, address.streetNumber].filter(Boolean).join(' ');
      const city = address.city || address.subregion || address.region;
      const label = [place, city].filter(Boolean).join(', ');
      if (label) return label;
    }
  } catch {
  }
  return formatCoords(latitude, longitude);
}

async function currentPosition() {
  const timeout = new Promise<null>((resolve) => setTimeout(() => resolve(null), POSITION_TIMEOUT_MS));
  const fresh = Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
  const position = await Promise.race([fresh, timeout]);
  return position ?? (await Location.getLastKnownPositionAsync());
}

export async function getCurrentPlace(): Promise<PlaceResult> {
  if (!(await Location.hasServicesEnabledAsync())) {
    throw new Error('Location services are turned off. Turn them on in your device settings.');
  }

  const { status } = await Location.requestForegroundPermissionsAsync();
  if (status !== 'granted') {
    throw new Error('Location permission was denied. You can still type the place manually.');
  }

  const position = await currentPosition();
  if (!position) {
    throw new Error('Could not determine your location. Try again outside or type the place.');
  }

  const { latitude, longitude } = position.coords;
  return { latitude, longitude, name: await describe(latitude, longitude) };
}

export async function openInMaps(latitude: number, longitude: number, label: string) {
  const query = encodeURIComponent(label || 'Payment');
  const webUrl = `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`;
  const nativeUrl = Platform.select({
    ios: `maps:0,0?q=${query}@${latitude},${longitude}`,
    android: `geo:0,0?q=${latitude},${longitude}(${query})`,
    default: webUrl,
  });

  try {
    await Linking.openURL(nativeUrl);
  } catch {
    await Linking.openURL(webUrl);
  }
}
