package org.omnicompile.worker

/** A delayed response for an older link must never authorize the newly filled link. */
class InspectedNetwork {
    data class Selection(val invitation:Invitation,val name:String)
    private var generation=0L
    private var selected:Selection?=null
    @Synchronized fun invalidate(){generation++;selected=null}
    @Synchronized fun begin():Long {invalidate();return generation}
    @Synchronized fun complete(ticket:Long,invitation:Invitation,name:String):Boolean {
        if(ticket!=generation)return false
        selected=Selection(invitation,name);return true
    }
    @Synchronized fun current():Selection?=selected
}
