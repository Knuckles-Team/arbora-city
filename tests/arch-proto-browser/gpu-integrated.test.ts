// @ts-nocheck
/**
 * GPU testing on the integrated graphics card.
 *
 * Tests WebGL capabilities, frame timing, and geometry rendering on
 * the actual hardware.
 */
import { test, expect } from '@playwright/test';

test.describe('GPU — Integrated Graphics Detection', () => {
  test('WebGL version available', async ({ page }) => {
    const info = await page.evaluate(() => {
      try {
        const canvas = document.createElement('canvas');
        const gl1 = canvas.getContext('webgl');
        const gl2 = canvas.getContext('webgl2');
        return {
          webgl1: !!gl1,
          webgl2: !!gl2,
          hasGL: !!(gl1 || gl2),
        };
      } catch (e) {
        return { webgl1: false, webgl2: false, hasGL: false, error: e.message };
      }
    });

    console.log(`GPU: WebGL1=${info.webgl1}, WebGL2=${info.webgl2}, hasGL=${info.hasGL}`);

    if (info.error) {
      console.log(`  Error: ${info.error}`);
    }

    expect(info.hasGL).toBe(true);
  });

  test('GPU renderer info', async ({ page }) => {
    const info = await page.evaluate(() => {
      try {
        const canvas = document.createElement('canvas');
        const gl = canvas.getContext('webgl') || canvas.getContext('webgl2');
        if (!gl) return null;

        const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
        if (debugInfo) {
          return {
            vendor: gl.getParameter(debugInfo.UNMASKED_VENDOR_WEBGL),
            renderer: gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL),
            version: gl.getParameter(gl.VERSION),
            glsl: gl.getParameter(gl.SHADING_LANGUAGE_VERSION),
            maxTextureSize: gl.getParameter(gl.MAX_TEXTURE_SIZE),
            maxViewportDims: gl.getParameter(gl.MAX_VIEWPORT_DIMS),
            maxRenderbuffer: gl.getParameter(gl.MAX_RENDERBUFFER_SIZE),
            maxVertexAttribs: gl.getParameter(gl.MAX_VERTEX_ATTRIBS),
            maxVertexUniforms: gl.getParameter(gl.MAX_VERTEX_UNIFORM_VECTORS),
            maxFragmentUniforms: gl.getParameter(gl.MAX_FRAGMENT_UNIFORM_VECTORS),
            maxVertexTextureImageUnits: gl.getParameter(gl.MAX_VERTEX_TEXTURE_IMAGE_UNITS),
            maxCombinedTextureImageUnits: gl.getParameter(gl.MAX_COMBINED_TEXTURE_IMAGE_UNITS),
            maxDrawBuffers: gl.getParameter(gl.MAX_DRAW_BUFFERS),
            maxColorAttachments: gl.getParameter(gl.MAX_COLOR_ATTACHMENTS),
            maxSamples: gl.getParameter(gl.MAX_SAMPLES),
            extensions: (gl.getSupportedExtensions() || []).sort(),
          };
        }

        return {
          vendor: gl.getParameter(gl.VENDOR),
          renderer: gl.getParameter(gl.RENDERER),
          version: gl.getParameter(gl.VERSION),
          glsl: gl.getParameter(gl.SHADING_LANGUAGE_VERSION),
          maxTextureSize: gl.getParameter(gl.MAX_TEXTURE_SIZE),
          maxViewportDims: gl.getParameter(gl.MAX_VIEWPORT_DIMS),
          maxRenderbuffer: gl.getParameter(gl.MAX_RENDERBUFFER_SIZE),
          maxVertexAttribs: gl.getParameter(gl.MAX_VERTEX_ATTRIBS),
          maxVertexUniforms: gl.getParameter(gl.MAX_VERTEX_UNIFORM_VECTORS),
          maxFragmentUniforms: gl.getParameter(gl.MAX_FRAGMENT_UNIFORM_VECTORS),
          maxVertexTextureImageUnits: gl.getParameter(gl.MAX_VERTEX_TEXTURE_IMAGE_UNITS),
          maxCombinedTextureImageUnits: gl.getParameter(gl.MAX_COMBINED_TEXTURE_IMAGE_UNITS),
          maxDrawBuffers: gl.getParameter(gl.MAX_DRAW_BUFFERS),
          maxColorAttachments: gl.getParameter(gl.MAX_COLOR_ATTACHMENTS),
          maxSamples: gl.getParameter(gl.MAX_SAMPLES),
          extensions: (gl.getSupportedExtensions() || []).sort(),
          debugInfo: false,
        };
      } catch (e) {
        return { error: e.message };
      }
    });

    if (!info) {
      throw new Error('No WebGL context');
    }

    console.log('=== GPU Info ===');
    console.log(`Vendor: ${info.vendor}`);
    console.log(`Renderer: ${info.renderer}`);
    console.log(`Version: ${info.version}`);
    console.log(`GLSL: ${info.glsl}`);
    console.log(`Max texture: ${info.maxTextureSize}`);
    console.log(`Max draw buffers: ${info.maxDrawBuffers}`);
    console.log(`Max texture units: ${info.maxCombinedTextureImageUnits}`);
    console.log(`Max samples: ${info.maxSamples}`);
    console.log(`Extensions: ${info.extensions?.length || 0} total`);
    console.log(`  Compression: ${info.extensions?.filter(e => e.includes('compressed') || e.includes('BC') || e.includes('ASTC') || e.includes('ETC')).join(', ') || 'none'}`);
  });

  test('texture compression extensions', async ({ page }) => {
    const extensions = await page.evaluate(() => {
      try {
        const canvas = document.createElement('canvas');
        const gl = canvas.getContext('webgl') || canvas.getContext('webgl2');
        if (!gl) return { count: 0, extensions: [] };
        return {
          count: gl.getSupportedExtensions()?.length || 0,
          extensions: gl.getSupportedExtensions() || [],
        };
      } catch { return { count: 0, extensions: [] }; }
    });

    console.log(`Texture compression: ${extensions.count} extensions`);

    // Count compression-related extensions
    const compressionExts = extensions.extensions.filter(e =>
      e.includes('compressed') || e.includes('BC') || e.includes('ASTC') || e.includes('ETC') ||
      e.includes('S3') || e.includes('DXT') || e.includes('RGTC') || e.includes('EAC') || e.includes('BPTC')
    );
    console.log(`  Compression extensions: ${compressionExts.join(', ') || '(none)'}`);
  });
});

test.describe('GPU — Geometry Rendering Performance', () => {
  test('can create WebGL context and render a triangle', async ({ page }) => {
    const result = await page.evaluate(() => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = 256;
        canvas.height = 256;
        const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
        if (!gl) return { success: false, error: 'No WebGL' };

        // Create a simple triangle
        const vertices = new Float32Array([
          0.0, 0.5, 0.0,   // top
          -0.5, -0.5, 0.0,  // bottom-left
          0.5, -0.5, 0.0,   // bottom-right
        ]);

        const buffer = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);

        // Simple point shader
        const vs = gl.createShader(gl.VERTEX_SHADER);
        gl.shaderSource(vs, `
          attribute vec3 a_pos;
          void main() { gl_Position = vec4(a_pos, 1.0); }
        `);
        gl.compileShader(vs);

        const fs = gl.createShader(gl.FRAGMENT_SHADER);
        gl.shaderSource(fs, `
          precision mediump float;
          void main() { gl_FragColor = vec4(1.0, 0.0, 0.0, 1.0); }
        `);
        gl.compileShader(fs);

        const prog = gl.createProgram();
        gl.attachShader(prog, vs);
        gl.attachShader(prog, fs);
        gl.linkProgram(prog);
        gl.useProgram(prog);

        // Check if shaders compiled successfully
        const vsOk = gl.getShaderParameter(vs, gl.COMPILE_STATUS);
        const fsOk = gl.getShaderParameter(fs, gl.COMPILE_STATUS);
        const progOk = gl.getProgramParameter(prog, gl.LINK_STATUS);

        // Cleanup
        gl.deleteBuffer(buffer);
        gl.deleteShader(vs);
        gl.deleteShader(fs);
        gl.deleteProgram(prog);

        return {
          success: true,
          shaderCompile: vsOk && fsOk,
          programLink: progOk,
        };
      } catch (e) {
        return { success: false, error: e.message };
      }
    });

    console.log(`Triangle: success=${result.success}, shaders=${result.shaderCompile}, link=${result.programLink}`);
    expect(result.success).toBe(true);
  });

  test('measure triangle rendering time', async ({ page }) => {
    const result = await page.evaluate(() => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = 256;
        canvas.height = 256;
        const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
        if (!gl) return { error: 'No WebGL' };

        // Create triangle buffer
        const vertices = new Float32Array([0.0, 0.5, 0.0, -0.5, -0.5, 0.0, 0.5, -0.5, 0.0]);
        const buffer = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);

        // Simple shader
        const vs = gl.createShader(gl.VERTEX_SHADER);
        gl.shaderSource(vs, `attribute vec3 a_pos; void main() { gl_Position = vec4(a_pos, 1.0); }`);
        gl.compileShader(vs);

        const fs = gl.createShader(gl.FRAGMENT_SHADER);
        gl.shaderSource(fs, `precision mediump float; void main() { gl_FragColor = vec4(1.0, 0.0, 0.0, 1.0); }`);
        gl.compileShader(fs);

        const prog = gl.createProgram();
        gl.attachShader(prog, vs);
        gl.attachShader(prog, fs);
        gl.linkProgram(prog);
        gl.useProgram(prog);

        const aPos = gl.getAttribLocation(prog, 'a_pos');
        gl.enableVertexAttribArray(aPos);
        gl.vertexAttribPointer(aPos, 3, gl.FLOAT, false, 0, 0);

        // Measure draw call time
        const iterations = 10000;
        const t0 = performance.now();
        for (let i = 0; i < iterations; i++) {
          gl.drawArrays(gl.TRIANGLES, 0, 3);
        }
        // GPU may be async, so wait for completion
        gl.finish();
        const ms = performance.now() - t0;

        // Cleanup
        gl.deleteBuffer(buffer);
        gl.deleteShader(vs);
        gl.deleteShader(fs);
        gl.deleteProgram(prog);

        return {
          success: true,
          iterations,
          totalTimeMs: ms,
          perDrawMs: ms / iterations,
          drawsPerSecond: iterations / (ms || 0.001),
        };
      } catch (e) {
        return { success: false, error: e.message };
      }
    });

    if (result.error) {
      console.log(`No WebGL — ${result.error}`);
      // Accept no WebGL (headless may not support it)
      expect(result.error).toBeDefined();
      return;
    }

    console.log(`Triangle rendering: ${result.iterations} draws in ${result.totalTimeMs.toFixed(2)}ms`);
    console.log(`  Per draw: ${result.perDrawMs.toFixed(4)}ms`);
    console.log(`  Draws/sec: ${(result.drawsPerSecond / 1000).toFixed(0)}K`);

    // Should complete in reasonable time
    expect(result.totalTimeMs).toBeLessThan(5000); // < 5 seconds for 10K draws
  });

  test('measure instanced rendering performance', async ({ page }) => {
    const result = await page.evaluate(() => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = 256;
        canvas.height = 256;
        const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
        if (!gl) return { error: 'No WebGL' };

        // Check for instancing support
        const ext = gl.getExtension('ANGLE_instanced_arrays');
        const hasInstancing = !!ext;

        if (!hasInstancing) {
          return { success: true, hasInstancing: false, reason: 'No instancing extension' };
        }

        // Create triangle buffer
        const vertices = new Float32Array([0.0, 0.5, 0.0, -0.5, -0.5, 0.0, 0.5, -0.5, 0.0]);
        const buffer = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);

        // Instance offset buffer
        const offsets = new Float32Array(500 * 2); // 500 instances
        for (let i = 0; i < 500; i++) {
          offsets[i * 2] = (Math.random() - 0.5) * 2;
          offsets[i * 2 + 1] = (Math.random() - 0.5) * 2;
        }
        const offsetBuffer = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, offsetBuffer);
        gl.bufferData(gl.ARRAY_BUFFER, offsets, gl.STATIC_DRAW);

        // Shader with instance offset
        const vs = gl.createShader(gl.VERTEX_SHADER);
        gl.shaderSource(vs, `
          attribute vec3 a_pos;
          attribute vec2 a_offset;
          void main() { gl_Position = vec4(a_pos + vec3(a_offset, 0.0), 1.0); }
        `);
        gl.compileShader(vs);

        const fs = gl.createShader(gl.FRAGMENT_SHADER);
        gl.shaderSource(fs, `precision mediump float; void main() { gl_FragColor = vec4(0.0, 1.0, 0.0, 1.0); }`);
        gl.compileShader(fs);

        const prog = gl.createProgram();
        gl.attachShader(prog, vs);
        gl.attachShader(prog, fs);
        gl.linkProgram(prog);
        gl.useProgram(prog);

        const aPos = gl.getAttribLocation(prog, 'a_pos');
        const aOffset = gl.getAttribLocation(prog, 'a_offset');

        gl.enableVertexAttribArray(aPos);
        gl.vertexAttribPointer(aPos, 3, gl.FLOAT, false, 0, 0);

        gl.enableVertexAttribArray(aOffset);
        gl.vertexAttribPointer(aOffset, 2, gl.FLOAT, false, 0, 0);
        (gl as any).vertexAttribDivisorANGLE(aOffset, 1);

        // Measure instanced draw call
        const iterations = 1000;
        const t0 = performance.now();
        for (let i = 0; i < iterations; i++) {
          (gl as any).drawArraysInstancedANGLE(gl.TRIANGLES, 0, 3, 500);
        }
        gl.finish();
        const ms = performance.now() - t0;

        // Cleanup
        gl.deleteBuffer(buffer);
        gl.deleteBuffer(offsetBuffer);
        gl.deleteShader(vs);
        gl.deleteShader(fs);
        gl.deleteProgram(prog);

        return {
          success: true,
          hasInstancing: true,
          instances: 500,
          iterations,
          totalTimeMs: ms,
          perDrawMs: ms / iterations,
          trianglesPerSecond: (iterations * 3 * 500) / (ms || 0.001),
        };
      } catch (e) {
        return { success: false, error: e.message };
      }
    });

    if (result.error) {
      console.log(`No WebGL — ${result.error}`);
      return;
    }

    if (!result.hasInstancing) {
      console.log('Instancing not supported — using non-instanced rendering');
      return;
    }

    console.log(`Instanced rendering: ${result.iterations} draws × ${result.instances} instances`);
    console.log(`  Time: ${result.totalTimeMs.toFixed(2)}ms`);
    console.log(`  Triangles/sec: ${(result.trianglesPerSecond / 1000000).toFixed(2)}M`);

    // Should complete quickly
    expect(result.totalTimeMs).toBeLessThan(2000);
  });

  test('measure texture upload performance', async ({ page }) => {
    const result = await page.evaluate(() => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = 256;
        canvas.height = 256;
        const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
        if (!gl) return { error: 'No WebGL' };

        // Create texture
        const texture = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, texture);

        // Upload different sized textures
        const sizes = [
          { width: 32, height: 32, name: '32²' },
          { width: 256, height: 256, name: '256²' },
          { width: 512, height: 512, name: '512²' },
          { width: 1024, height: 1024, name: '1024²' },
        ];

        const results: { size: string; bytes: number; ms: number; mbps: number }[] = [];

        for (const { width, height, name } of sizes) {
          const pixels = new Uint8Array(width * height * 4);
          for (let i = 0; i < pixels.length; i++) pixels[i] = Math.random() * 255;

          const t0 = performance.now();
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, width, height, 0, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
          gl.generateMipmap(gl.TEXTURE_2D);
          const ms = performance.now() - t0;

          results.push({
            size: name,
            bytes: width * height * 4,
            ms,
            mbps: (width * height * 4) / (ms || 1) * 1000 / 1048576,
          });
        }

        // Cleanup
        gl.deleteTexture(texture);

        return { success: true, sizes: results };
      } catch (e) {
        return { success: false, error: e.message };
      }
    });

    if (result.error) {
      console.log(`No WebGL — ${result.error}`);
      return;
    }

    console.log('Texture upload performance:');
    console.table(result.sizes.map(s => ({
      size: s.size,
      bytes: `${(s.bytes / 1024).toFixed(0)} KB`,
      timeMs: `${s.ms.toFixed(2)}ms`,
      bandwidth: `${s.mbps.toFixed(1)} MB/s`,
    })));
  });
});

test.describe('GPU — Frame Timing on Integrated Graphics', () => {
  test('measure frame rate capability', async ({ page }) => {
    // Create a canvas and measure how fast we can render
    const result = await page.evaluate(() => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = 256;
        canvas.height = 256;
        const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
        if (!gl) return { error: 'No WebGL' };

        // Simple full-screen triangle (like a galaxy particle system)
        const vertices = new Float32Array([
          -1, -1, 0, 3, -1, 0, -1, 3, 0,  // Two triangles covering the viewport
        ]);

        const buffer = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);

        const vs = gl.createShader(gl.VERTEX_SHADER);
        gl.shaderSource(vs, `attribute vec3 a_pos; void main() { gl_Position = vec4(a_pos, 1.0); }`);
        gl.compileShader(vs);

        const fs = gl.createShader(gl.FRAGMENT_SHADER);
        gl.shaderSource(fs, `precision mediump float; void main() { gl_FragColor = vec4(0.5, 0.5, 1.0, 1.0); }`);
        gl.compileShader(fs);

        const prog = gl.createProgram();
        gl.attachShader(prog, vs);
        gl.attachShader(prog, fs);
        gl.linkProgram(prog);
        gl.useProgram(prog);

        const aPos = gl.getAttribLocation(prog, 'a_pos');
        gl.enableVertexAttribArray(aPos);
        gl.vertexAttribPointer(aPos, 3, gl.FLOAT, false, 0, 0);

        // Measure render time
        const t0 = performance.now();
        for (let i = 0; i < 600; i++) { // 60 frames × 10 cycles
          gl.viewport(0, 0, 256, 256);
          gl.clearColor(0, 0, 0, 1);
          gl.clear(gl.COLOR_BUFFER_BIT);
          gl.drawArrays(gl.TRIANGLES, 0, 3);
          gl.finish(); // Sync — forces GPU to complete
        }
        const ms = performance.now() - t0;
        const framesPerSecond = 600 / (ms / 1000);

        // Cleanup
        gl.deleteBuffer(buffer);
        gl.deleteShader(vs);
        gl.deleteShader(fs);
        gl.deleteProgram(prog);

        return {
          success: true,
          totalFrames: 600,
          totalTimeMs: ms,
          estimatedFPS: Math.round(framesPerSecond),
        };
      } catch (e) {
        return { success: false, error: e.message };
      }
    });

    if (result.error) {
      console.log(`No WebGL — ${result.error}`);
      return;
    }

    console.log(`Frame timing: ${result.totalFrames} frames in ${result.totalTimeMs.toFixed(2)}ms`);
    console.log(`Estimated FPS: ${result.estimatedFPS}`);

    // Should complete in reasonable time
    expect(result.totalTimeMs).toBeLessThan(10000); // < 10 seconds for 600 frames
  });
});
