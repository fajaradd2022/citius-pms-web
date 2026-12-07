package id.citius.pms;

import android.os.Bundle;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebView;
import com.getcapacitor.Bridge;
import com.getcapacitor.BridgeActivity;
import com.getcapacitor.BridgeWebViewClient;

/**
 * Citius PMS (Capacitor Opsi A, PRD §13.2).
 *
 * Bawaan Capacitor membuka `server.errorPath` (offline.html, "Tidak ada koneksi") untuk SEMUA respons HTTP 4xx/5xx
 * halaman utama. Akibatnya halaman verifikasi bot Cloudflare (HTTP 403 "Just a moment…") atau halaman 404 aplikasi
 * langsung tampil sebagai "Tidak ada koneksi". Halaman offline kini hanya untuk gangguan jaringan sungguhan
 * (`onReceivedError`: tanpa internet, DNS gagal, timeout); respons HTTP tetap ditampilkan apa adanya.
 */
public class MainActivity extends BridgeActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        bridge.setWebViewClient(new PmsWebViewClient(bridge));
    }

    private static class PmsWebViewClient extends BridgeWebViewClient {

        PmsWebViewClient(Bridge bridge) {
            super(bridge);
        }

        @Override
        public void onReceivedHttpError(WebView view, WebResourceRequest request, WebResourceResponse errorResponse) {
            // Sengaja tidak memanggil super (yang mengalihkan ke offline.html). Plugin yang dipakai (app, camera,
            // splash-screen, status-bar) tidak memakai event HTTP error, jadi tidak ada listener yang terlewat.
        }
    }
}
