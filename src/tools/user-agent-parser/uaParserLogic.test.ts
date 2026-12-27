import { describe, it, expect } from 'vitest';
import { parseUserAgent, UA_PRESETS } from './uaParserLogic';

describe('uaParserLogic', () => {
  it('correctly parses Chrome on Windows 11', () => {
    const preset = UA_PRESETS.find((p) => p.id === 'chrome-win')!;
    const res = parseUserAgent(preset.ua);

    expect(res.browser.name).toBe('Chrome');
    expect(res.browser.major).toBe('122');
    expect(res.os.name).toBe('Windows');
    expect(res.os.version).toBe('10 / 11');
    expect(res.engine.name).toBe('Blink');
    expect(res.device.type).toBe('Desktop');
    expect(res.cpu.architecture).toContain('x86_64');
    expect(res.isBot).toBe(false);
  });

  it('correctly parses Safari on iPhone iOS', () => {
    const preset = UA_PRESETS.find((p) => p.id === 'iphone-safari')!;
    const res = parseUserAgent(preset.ua);

    expect(res.browser.name).toBe('Safari');
    expect(res.browser.version).toBe('17.3');
    expect(res.os.name).toBe('iOS');
    expect(res.os.version).toBe('17.3');
    expect(res.device.type).toBe('Mobile');
    expect(res.isBot).toBe(false);
  });

  it('correctly identifies Googlebot crawler', () => {
    const preset = UA_PRESETS.find((p) => p.id === 'googlebot')!;
    const res = parseUserAgent(preset.ua);

    expect(res.isBot).toBe(true);
    expect(res.device.type).toBe('Bot');
    expect(res.botDetails).toContain('Googlebot');
  });

  it('handles empty string gracefully', () => {
    const res = parseUserAgent('');

    expect(res.browser.name).toBe('Unknown Browser');
    expect(res.os.name).toBe('Unknown OS');
    expect(res.device.type).toBe('Unknown');
    expect(res.isBot).toBe(false);
  });

  it('parses legacy Windows, CrOS, Android, Tablet, arm/x86 CPUs, Safari fallback, and generic bot', () => {
    expect(parseUserAgent('Windows NT 6.3').os).toEqual({ name: 'Windows', version: '8.1' });
    expect(parseUserAgent('Windows NT 6.2').os).toEqual({ name: 'Windows', version: '8' });
    expect(parseUserAgent('Windows NT 6.1').os).toEqual({ name: 'Windows', version: '7' });
    expect(parseUserAgent('Windows 95').os).toEqual({ name: 'Windows', version: 'Unknown' });
    expect(parseUserAgent('CrOS x86_64 armv7l').os).toEqual({
      name: 'Chrome OS',
      version: 'Unknown',
    });
    expect(parseUserAgent('Linux i686').os).toEqual({ name: 'Linux', version: 'Unknown' });
    expect(parseUserAgent('Linux i686').cpu.architecture).toBe('x86 (32-bit)');
    expect(parseUserAgent('Linux armv7l').cpu.architecture).toBe('arm (32-bit)');
    expect(parseUserAgent('Linux aarch64').cpu.architecture).toBe('arm64');
    expect(parseUserAgent('Mozilla/5.0 Safari').browser.name).toBe('Safari');
    expect(parseUserAgent('Android 13 Tablet').device.type).toBe('Tablet');
    expect(parseUserAgent('SomeCustomCrawler/1.0').isBot).toBe(true);
    expect(parseUserAgent('Mozilla/5.0 AppleWebKit/537.36 (Linux; Android 14)').engine.name).toBe(
      'WebKit'
    );
    expect(parseUserAgent('Mozilla/5.0 Gecko/20100101 Firefox/123.0').engine.name).toBe('Gecko');
    expect(parseUserAgent('Mozilla/5.0 (X11; Ubuntu; Linux)').os.name).toBe('Ubuntu Linux');
  });
});
