package org.omnicompile.worker
import org.junit.Assert.*
import org.junit.Test
class InspectedNetworkTest {
    @Test fun aNewLinkRejectsAnEarlierInspectionResponse(){
        val gate=InspectedNetwork();val old=gate.begin();gate.invalidate()
        val invitation=Invitation("https://grid.example","a".repeat(43))
        assertFalse(gate.complete(old,invitation,"Old network"));assertNull(gate.current())
        val fresh=gate.begin();assertTrue(gate.complete(fresh,invitation,"Reviewed network"))
        assertEquals("Reviewed network",gate.current()?.name);gate.invalidate();assertNull(gate.current())
    }
}
