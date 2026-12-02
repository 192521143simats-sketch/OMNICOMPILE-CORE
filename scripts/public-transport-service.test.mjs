import {test} from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {resolve} from 'node:path';
const script=resolve('scripts/Ensure-Public-Transport-Service.ps1').replaceAll("'","''");
function run(setup,url='https://omnicompile-server.tail4c8dab.ts.net'){
 return spawnSync('powershell.exe',['-NoProfile','-NonInteractive','-Command',`$ErrorActionPreference='Stop';${setup}; & '${script}' -TransportUrl '${url}'`],{encoding:'utf8',windowsHide:true,timeout:15000});
}
const service=`$global:fixtureState='Running';function Get-Service { [pscustomobject]@{Status=$global:fixtureState} };function Get-CimInstance { [pscustomobject]@{PathName='D:\\Tailscale\\tailscaled.exe'} };function Test-Path { $true }`;
test('running Tailscale is preserved without starting or reconfiguring it',{skip:process.platform!=='win32'},()=>{
 const r=run(service+`;function Start-Service {throw 'Unexpected start'}`);assert.equal(r.status,0,r.stderr);
});
test('stopped Tailscale starts when Windows permits it',{skip:process.platform!=='win32'},()=>{
 const r=run(service+`;$global:fixtureState='Stopped';function Start-Service {$global:fixtureState='Running';Write-Output 'STARTED'}`);assert.equal(r.status,0,r.stderr);assert.match(r.stdout,/STARTED/);
});
test('missing service executable is diagnosed before public route polling',{skip:process.platform!=='win32'},()=>{
 const r=run(service+`;function Test-Path {$false};function Start-Service {throw 'Unexpected start'}`);assert.notEqual(r.status,0);assert.match(r.stderr,/service executable is missing/i);
});
test('service start failure gives an administrator action without claiming public readiness',{skip:process.platform!=='win32'},()=>{
 const r=run(service+`;$global:fixtureState='Stopped';function Start-Service {throw 'Access denied'}`);assert.notEqual(r.status,0);assert.match(r.stderr,/Administrator/);
});
test('other operator transports do not touch Tailscale',{skip:process.platform!=='win32'},()=>{
 const r=run(`function Get-Service {throw 'Unexpected service access'}`,'https://fixture.trycloudflare.com');assert.equal(r.status,0,r.stderr);
});
