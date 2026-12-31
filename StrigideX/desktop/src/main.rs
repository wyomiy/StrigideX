#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]
use std::time::Duration;
use reqwest::Url;
#[tauri::command]
async fn literature(url:String)->Result<serde_json::Value,String>{
 let u=Url::parse(&url).map_err(|_|"Invalid URL")?;
 if u.scheme()!="https"||u.port().is_some()||!matches!(u.host_str(),Some("api.crossref.org"|"api.openalex.org"|"www.ebi.ac.uk"|"eutils.ncbi.nlm.nih.gov")){return Err("Unsupported provider".into())}
 let client=reqwest::Client::builder().timeout(Duration::from_secs(18)).redirect(reqwest::redirect::Policy::none()).build().map_err(|_|"Network unavailable")?;
 let r=client.get(u).send().await.map_err(|_|"Check your connection")?;
 let status=r.status().as_u16();let body=r.text().await.map_err(|_|"Unreadable response")?;
 Ok(serde_json::json!({"status":status,"body":body}))
}
#[tauri::command]
fn external(url:String)->Result<(),String>{
 let u=Url::parse(&url).map_err(|_|"Invalid URL")?;
 if u.scheme()!="https"{return Err("HTTPS required".into())}
 open::that_detached(u.as_str()).map_err(|_|"Browser unavailable".into())
}
fn main(){tauri::Builder::default().invoke_handler(tauri::generate_handler![literature,external,window_mode]).run(tauri::generate_context!()).expect("Startup failed")}
#[tauri::command]
fn window_mode(window:tauri::WebviewWindow,mode:String)->Result<(),String>{
 match mode.as_str(){
 "full"=>window.set_fullscreen(!window.is_fullscreen().unwrap_or(false)),
 "exit"=>window.set_fullscreen(false),
 "max"=>if window.is_maximized().unwrap_or(false){window.unmaximize()}else{window.maximize()},
 "pin"=>window.set_always_on_top(!window.is_always_on_top().unwrap_or(false)),
 "mini"=>window.set_size(tauri::LogicalSize::new(420.,640.)),
 "normal"=>window.set_size(tauri::LogicalSize::new(1240.,830.)),
 _=>return Err("Unavailable".into())
 }.map_err(|_|"Window mode unavailable".into())
}

