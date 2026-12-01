package org.omnicompile.worker

import java.net.URI
import java.net.URLDecoder

object WorkerLink {
    fun parse(value:String):String {
        require(value.length<=8192)
        val uri=URI(value)
        require(uri.scheme=="omnicompile-worker" && uri.host=="join" && uri.rawUserInfo==null && uri.port==-1 && uri.rawFragment==null && (uri.rawPath?:"").isEmpty())
        val query=uri.rawQuery?:throw IllegalArgumentException("Missing network link")
        require(query.startsWith("url=") && !query.contains('&'))
        val invitation=URLDecoder.decode(query.substring(4),"UTF-8")
        Invitation.parse(invitation,false)
        return invitation
    }
}
