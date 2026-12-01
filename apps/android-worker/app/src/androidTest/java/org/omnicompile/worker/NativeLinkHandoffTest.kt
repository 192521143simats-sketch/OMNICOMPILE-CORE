package org.omnicompile.worker

import android.content.Context
import android.content.Intent
import android.net.Uri
import android.view.WindowManager
import androidx.test.core.app.ActivityScenario
import androidx.test.platform.app.InstrumentationRegistry
import androidx.test.runner.lifecycle.ActivityLifecycleMonitorRegistry
import androidx.test.runner.lifecycle.Stage
import androidx.compose.ui.test.*
import androidx.compose.ui.test.junit4.createEmptyComposeRule
import org.junit.Assert.*
import org.junit.Rule
import org.junit.Test

/** Side-by-side test package only: no live admission, credentials or network calls. */
class NativeLinkHandoffTest {
    @get:Rule val compose=createEmptyComposeRule()
    private fun open(context:Context,link:String)=Intent(Intent.ACTION_VIEW,
        Uri.parse("omnicompile-worker://join?url="+Uri.encode(link))).setPackage(context.packageName).addCategory(Intent.CATEGORY_BROWSABLE)
        .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_SINGLE_TOP)

    @Test fun coldAndRunningAppPrefillWithoutEnrollment(){
        val context=InstrumentationRegistry.getInstrumentation().targetContext
        require(context.packageName=="org.omnicompile.worker.acceptance") { "Use isolated acceptance APK; preserve the installed worker." }
        val first="https://omnicompile-core-platform.vercel.app/join-network-a/"+"a".repeat(43)
        val second="https://omnicompile-core-platform.vercel.app/join-network-b/"+"b".repeat(43)
        ActivityScenario.launch<MainActivity>(open(context,first)).use { scenario ->
            lateinit var original:MainActivity
            lateinit var launchIntent:Intent
            scenario.onActivity { original=it;launchIntent=Intent(it.intent);it.window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON) }
            compose.onNodeWithText("Network join link").assertTextContains(first)
            compose.onNodeWithContentDescription("Consent to resource contribution").assertIsOff()
            compose.onNodeWithText("Become a Worker").performScrollTo().assertIsNotEnabled()
            compose.runOnIdle {assertFalse(AndroidRuntime.state.value.hasEnrollment);assertFalse(AndroidRuntime.hasInspectedNetwork())}
            compose.onNodeWithContentDescription("Consent to resource contribution").performScrollTo().performClick().assertIsOn()
            context.startActivity(open(context,second));compose.waitForIdle()
            compose.waitUntil(10000){compose.onAllNodesWithText(second).fetchSemanticsNodes().isNotEmpty()}
            compose.runOnIdle {
                val resumed=ActivityLifecycleMonitorRegistry.getInstance().getActivitiesInStage(Stage.RESUMED).filterIsInstance<MainActivity>()
                assertEquals(1,resumed.size);assertSame(original,resumed.single())
            }
            compose.onNodeWithText("Network join link").assertTextContains(second)
            compose.onNodeWithContentDescription("Consent to resource contribution").assertIsOff()
            compose.onNodeWithText("Become a Worker").performScrollTo().assertIsNotEnabled()
            context.startActivity(open(context,"file:///untrusted"));compose.waitForIdle()
            compose.onNodeWithText("Network join link").assertTextContains(second)
            compose.runOnIdle {assertFalse(AndroidRuntime.state.value.hasEnrollment);assertFalse(AndroidRuntime.hasInspectedNetwork())}
            compose.runOnIdle {
                // ActivityScenario matches lifecycle events against its launch intent.
                // onNewIntent correctly updates the app intent; restore only the disposable
                // fixture's launch intent so the test harness can observe destruction.
                original.intent=launchIntent
                original.window.clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
                original.finishAndRemoveTask()
            }
        }
    }
}
