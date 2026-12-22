// Agent Nadya — Full Entry & Link Map
// Chain: ui/index.html -> api/bot_connection.py -> brain/main/nadya_brain.py -> brain/ai/ai_client.py

pub struct NadyaEntry {
    pub name: &'static str,
    pub ui_preview: &'static str,
    pub api_route: &'static str,
    pub brain_main: &'static str,
    pub brain_ai: &'static str,
    pub server: &'static str,
}

pub fn entry_config() -> NadyaEntry {
    NadyaEntry {
        name: "Agent Nadya",
        ui_preview: "ui/index.html",
        api_route: "/api/chat",
        brain_main: "brain/main/nadya_brain.py",
        brain_ai: "brain/ai/ai_client.py",
        server: "server.py",
    }
}
