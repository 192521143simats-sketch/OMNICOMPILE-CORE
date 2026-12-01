package org.omnicompile.worker

import org.junit.Assert.*
import org.junit.Test
import java.net.URLEncoder

class WorkerLinkTest {
    private val invitation="https://omnicompile-core-platform.vercel.app/join-network-a/"+"a".repeat(43)
    private fun deep(value:String)="omnicompile-worker://join?url="+URLEncoder.encode(value,"UTF-8")
    @Test fun extractsOnlyTheNetworkLink(){assertEquals(invitation,WorkerLink.parse(deep(invitation)))}
    @Test fun rejectsMalformedOrCredentialBearingLinks(){
        for(value in listOf("https://x.test",deep("file:///secret"),deep("https://user:pass@x.test/join/"+"a".repeat(43)),deep(invitation)+"&url=other",deep(invitation)+"#extra")){
            assertThrows(Exception::class.java){WorkerLink.parse(value)}
        }
    }
}
