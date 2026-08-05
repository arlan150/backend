import { NodeSDK } from '@opentelemetry/sdk-node';
import { OTLPTraceExporter } from '@opentelemetry/exporter-trace-otlp-http';
import { resourceFromAttributes } from '@opentelemetry/resources';
import { ATTR_SERVICE_NAME } from '@opentelemetry/semantic-conventions';
import { HttpInstrumentation } from '@opentelemetry/instrumentation-http';
import { ExpressInstrumentation } from '@opentelemetry/instrumentation-express';
import { PrismaInstrumentation } from '@prisma/instrumentation';

// URL de Tempo (nom du service Docker + port OTLP HTTP)
const exporter = new OTLPTraceExporter({
  url: 'http://tempo:4318/v1/traces',
});

const sdk = new NodeSDK({
  resource: resourceFromAttributes({
    [ATTR_SERVICE_NAME]: 'invoce-backend',
  }),
  traceExporter: exporter,
  instrumentations: [
    new HttpInstrumentation(),
    new ExpressInstrumentation(),
    new PrismaInstrumentation(),
  ],
});

// Correction 1 : sdk.start() est synchrone, on utilise un try/catch
try {
  sdk.start();
  console.log('✅ OpenTelemetry SDK initialized');
} catch (error: unknown) {
  console.log('❌ Error initializing OTel', error);
}

// Fermeture propre lors de l'arrêt du conteneur
process.on('SIGTERM', () => {
  sdk.shutdown()
    .then(() => console.log('OpenTelemetry SDK shut down'))
    // Correction 2 : On type explicitement le paramètre error
    .catch((error: unknown) => console.log('Error shutting down OTel', error))
    .finally(() => process.exit(0));
});