package app.gi4nny;

import android.os.Bundle;
import android.view.WindowManager;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    public void onCreate(Bundle savedInstanceState) {
        // Local plugins must be registered before super.onCreate.
        registerPlugin(AppSecurityPlugin.class);
        super.onCreate(savedInstanceState);
        // Secure by default from the very first frame. The web layer can relax it later from the config.
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_SECURE);
    }
}
