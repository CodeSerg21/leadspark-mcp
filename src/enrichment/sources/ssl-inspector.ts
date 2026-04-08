import * as tls from 'tls';
import type { EnrichmentResult, SslData } from '../types.js';

export async function inspectSsl(domain: string): Promise<EnrichmentResult<SslData>> {
  const start = Date.now();

  return new Promise((resolve) => {
    const timeout = setTimeout(() => {
      resolve({
        success: false,
        source: 'ssl',
        data: null,
        error: 'SSL inspection timed out',
        durationMs: Date.now() - start,
      });
    }, 5000);

    try {
      const socket = tls.connect(443, domain, { servername: domain }, () => {
        clearTimeout(timeout);
        const cert = socket.getPeerCertificate();
        socket.destroy();

        if (!cert || !cert.subject) {
          resolve({
            success: true,
            source: 'ssl',
            data: {
              organization: null,
              country: null,
              state: null,
              locality: null,
              validFrom: null,
              validTo: null,
            },
            durationMs: Date.now() - start,
          });
          return;
        }

        resolve({
          success: true,
          source: 'ssl',
          data: {
            organization: (Array.isArray(cert.subject.O) ? cert.subject.O[0] : cert.subject.O) || null,
            country: (Array.isArray(cert.subject.C) ? cert.subject.C[0] : cert.subject.C) || null,
            state: (Array.isArray(cert.subject.ST) ? cert.subject.ST[0] : cert.subject.ST) || null,
            locality: (Array.isArray(cert.subject.L) ? cert.subject.L[0] : cert.subject.L) || null,
            validFrom: cert.valid_from || null,
            validTo: cert.valid_to || null,
          },
          durationMs: Date.now() - start,
        });
      });

      socket.on('error', () => {
        clearTimeout(timeout);
        resolve({
          success: false,
          source: 'ssl',
          data: null,
          error: 'SSL connection failed',
          durationMs: Date.now() - start,
        });
      });
    } catch (error) {
      clearTimeout(timeout);
      resolve({
        success: false,
        source: 'ssl',
        data: null,
        error: error instanceof Error ? error.message : 'Unknown error',
        durationMs: Date.now() - start,
      });
    }
  });
}
