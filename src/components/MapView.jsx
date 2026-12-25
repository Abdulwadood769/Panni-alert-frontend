import React from 'react'
import {MapContainer,TileLayer,Marker,Popup} from 'react-leaflet'
import L from 'leaflet'
import {Status} from './UI'
const iconFor=status=>L.divIcon({className:'custom-pin-wrap',html:`<div class="map-pin ${status==='Fixed'?'fixed':status==='In Progress'?'progress':''}"><span></span></div>`,iconSize:[24,24],iconAnchor:[12,12]})
export default function MapView({reports=[],height=420,onSelect,center}) {
 const valid=reports.filter(r=>Number.isFinite(Number(r.lat))&&Number.isFinite(Number(r.lng)))
 const mapCenter=center|| (valid.length?[Number(valid[0].lat),Number(valid[0].lng)]:[24.8607,67.0011])
 return <div className="map-frame" style={{height}}><MapContainer key={mapCenter.join(',')} center={mapCenter} zoom={valid.length?13:11} scrollWheelZoom style={{height:'100%',width:'100%'}}><TileLayer attribution='&copy; OpenStreetMap contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"/>{valid.map(r=><Marker key={r.id} position={[Number(r.lat),Number(r.lng)]} icon={iconFor(r.status)} eventHandlers={{click:()=>onSelect?.(r)}}><Popup><b>{r.title}</b><br/>{r.location}<br/><Status value={r.status}/></Popup></Marker>)}</MapContainer></div>
}
