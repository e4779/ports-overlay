--- src/components/marker/video/VideoPlayer.tsx
+++ src/components/marker/video/VideoPlayer.tsx
@@ -61,27 +61,51 @@
     }
   }, [pendingPlayPause, dispatch, videoRef]);
 
-  // Set up HLS source — handles both native HLS (Safari) and hls.js (Chrome/Firefox)
+  // Play the file itself first. A direct stream loads and seeks at once, and its duration is the
+  // scene's, so the timeline and the seek bar agree. Stash's HLS is a live transcode: slow to
+  // start and to seek, and its duration is not the scene's until the transcode has run through.
+  // When the browser cannot decode the file (error event), fall back to HLS.
   useEffect(() => {
     const video = videoRef.current;
     if (!video || !scene) return;
+    const query = stashApiKey ? `?apikey=${stashApiKey}` : "";
+    const directUrl = `${stashUrl}/scene/${scene.id}/stream${query}`;
+    const hlsUrl = `${stashUrl}/scene/${scene.id}/stream.m3u8${query}`;
 
-    const url = `${stashUrl}/scene/${scene.id}/stream.m3u8${stashApiKey ? `?apikey=${stashApiKey}` : ""}`;
+    let hls: Hls | null = null;
+    let direct = true;
+    const startHls = () => {
+      direct = false;
+      if (video.canPlayType("application/vnd.apple.mpegurl")) {
+        video.src = hlsUrl;
+      } else if (Hls.isSupported()) {
+        hls = new Hls();
+        hls.loadSource(hlsUrl);
+        hls.attachMedia(video);
+      }
+    };
+    const onError = () => {
+      if (direct) startHls();
+    };
+    const onLoaded = () => {
+      // the file plays: from here on the error listener would only react to HLS troubles
+      video.removeEventListener("error", onError);
+    };
 
-    if (video.canPlayType("application/vnd.apple.mpegurl")) {
-      video.src = url;
-      return () => {
-        video.removeAttribute("src");
-        video.load();
-      };
-    } else if (Hls.isSupported()) {
-      const hls = new Hls();
-      hls.loadSource(url);
-      hls.attachMedia(video);
-      return () => hls.destroy();
-    }
+    video.addEventListener("error", onError);
+    video.addEventListener("loadedmetadata", onLoaded, { once: true });
+    video.src = directUrl;
+
+    return () => {
+      video.removeEventListener("error", onError);
+      video.removeEventListener("loadedmetadata", onLoaded);
+      hls?.destroy();
+      video.removeAttribute("src");
+      video.load();
+    };
   }, [scene, stashUrl, stashApiKey, videoRef]);
 
+
   // Set up video event listeners to dispatch metadata updates to Redux
   useEffect(() => {
     const video = videoRef.current;
