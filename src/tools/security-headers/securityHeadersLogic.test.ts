import { describe, it, expect } from 'vitest';
import {
  buildCspHeader,
  buildHstsHeader,
  evaluateSecurityScore,
  generateServerSnippets,
  createDefaultConfig,
  SECURITY_PRESETS,
} from './securityHeadersLogic';
import { SecurityHeadersConfig } from './types';

describe('securityHeadersLogic', () => {
  it('builds Content-Security-Policy header correctly', () => {
    const config = createDefaultConfig();
    const csp = buildCspHeader(config.csp);
    expect(csp).toContain("default-src 'self'");
    expect(csp).toContain('upgrade-insecure-requests');
  });

  it('builds HSTS header string with options', () => {
    const config = createDefaultConfig();
    const hsts = buildHstsHeader(config.hsts);
    expect(hsts).toBe('max-age=31536000; includeSubDomains; preload');
  });

  it('evaluates security score with A+ for strict configuration', () => {
    const strictPreset = SECURITY_PRESETS[0];
    const audit = evaluateSecurityScore(strictPreset.config);
    expect(audit.grade).toBe('A+');
    expect(audit.score).toBeGreaterThanOrEqual(95);
    expect(audit.warnings.length).toBe(0);
  });

  it('flags unsafe-inline scripts with warnings and reduces score', () => {
    const config: SecurityHeadersConfig = {
      ...createDefaultConfig(),
      csp: {
        ...createDefaultConfig().csp,
        scriptSrc: ["'self'", "'unsafe-inline'"],
      },
    };
    const audit = evaluateSecurityScore(config);
    expect(audit.warnings.some((w) => w.includes('unsafe-inline'))).toBe(true);
  });

  it('generates server configuration snippets for Nginx, Apache, and Netlify', () => {
    const config = createDefaultConfig();
    const nginx = generateServerSnippets(config, 'nginx');
    expect(nginx).toContain('add_header Content-Security-Policy');
    expect(nginx).toContain('always;');

    const apache = generateServerSnippets(config, 'apache');
    expect(apache).toContain('Header always set Content-Security-Policy');

    const netlify = generateServerSnippets(config, 'netlify');
    expect(netlify).toContain('/*\n');

    const cloudflare = generateServerSnippets(config, 'cloudflare');
    expect(cloudflare).toContain('const headers = {');

    const raw = generateServerSnippets(config, 'raw' as 'nginx');
    expect(raw).toContain('Content-Security-Policy:');
  });

  it('handles disabled HSTS, empty CSP/policies, unsafe-eval, and low grades', () => {
    const bare: SecurityHeadersConfig = {
      csp: {
        defaultSrc: [],
        scriptSrc: [],
        styleSrc: [],
        imgSrc: [],
        connectSrc: [],
        frameAncestors: [],
        upgradeInsecure: false,
      },
      hsts: { enabled: false, maxAge: 0, includeSubDomains: false, preload: false },
      xFrameOptions: 'OFF',
      xContentTypeOptions: false,
      referrerPolicy: '',
      permissionsPolicy: '',
    };
    expect(buildCspHeader(bare.csp)).toBe('');
    expect(buildHstsHeader(bare.hsts)).toBe('');
    const fAudit = evaluateSecurityScore(bare);
    expect(fAudit.grade).toBe('F');
    expect(fAudit.warnings.length).toBeGreaterThanOrEqual(4);

    // HSTS without preload + unsafe-eval + unsafe-inline
    const evalConfig: SecurityHeadersConfig = {
      ...createDefaultConfig(),
      hsts: { enabled: true, maxAge: 3600, includeSubDomains: false, preload: false },
      csp: {
        ...createDefaultConfig().csp,
        scriptSrc: ["'self'", "'unsafe-inline'", "'unsafe-eval'"],
      },
      xFrameOptions: 'OFF',
      xContentTypeOptions: false,
    };
    expect(buildHstsHeader(evalConfig.hsts)).toBe('max-age=3600');
    const cAudit = evaluateSecurityScore(evalConfig);
    expect(cAudit.warnings.some((w) => w.includes('unsafe-eval'))).toBe(true);
    expect(cAudit.grade).toBe('F');

    // Intermediate A / B / C grades
    const bAudit = evaluateSecurityScore({
      ...createDefaultConfig(),
      hsts: { enabled: true, maxAge: 3600, includeSubDomains: false, preload: false },
      xFrameOptions: 'OFF',
      referrerPolicy: '',
    });
    expect(bAudit.grade).toBe('B');

    const cOnly = evaluateSecurityScore({
      ...createDefaultConfig(),
      hsts: { enabled: false, maxAge: 0, includeSubDomains: false, preload: false },
      xFrameOptions: 'OFF',
      referrerPolicy: '',
    });
    expect(cOnly.grade).toBe('C');

    const aAudit = evaluateSecurityScore({
      ...SECURITY_PRESETS[1].config,
      referrerPolicy: '',
    });
    expect(aAudit.grade).toBe('A');
  });
});
