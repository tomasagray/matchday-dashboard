import {defineConfig} from 'vite';
import react from '@vitejs/plugin-react';


export default defineConfig({
    // Base public path when served in development or production
    base: '/',

    // Server configuration
    server: {
        host: '0.0.0.0', // Allow access from external IPs
        port: 3000,
        open: false,      // Open the browser on server start
        cors: true,
        allowedHosts: [
            'localhost',
            '192.168.0.239',
            'hal9000',
            "react.dev.hal9000",
        ],
    },

    // Build configuration
    build: {
        outDir: 'build', // Output directory for build files
        sourcemap: true, // Generate source maps for debugging
        rolldownOptions: {
            output: {
                codeSplitting: {
                    groups: [
                        {
                            name: 'large-chunks',
                            test: /node_modules/,
                            minSize: 100000,
                            maxSize: 250000,
                            priority: 10,
                        },
                    ],
                },
            },
        }
    },

    // Plugins
    plugins: [
        react(),
    ],
})
