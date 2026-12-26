param([Parameter(Mandatory = $true)][string]$Payload)

$ErrorActionPreference = 'Stop'
try {
  $json = [Text.Encoding]::UTF8.GetString([Convert]::FromBase64String($Payload)) | ConvertFrom-Json
  $title = [string]$json.title
  $body = [string]$json.body

  [void][Windows.UI.Notifications.ToastNotificationManager, Windows.UI.Notifications, ContentType = WindowsRuntime]
  [void][Windows.Data.Xml.Dom.XmlDocument, Windows.Data.Xml.Dom.XmlDocument, ContentType = WindowsRuntime]

  $appId = $null
  try {
    $apps = @(Get-StartApps -ErrorAction Stop)
    $entry = $apps | Where-Object { $_.Name -eq 'DeepSeek Harness' } | Select-Object -First 1
    if ($null -eq $entry) {
      $entry = $apps | Where-Object { $_.AppID -eq 'electron.app.DeepSeek Harness' } | Select-Object -First 1
    }
    if ($null -ne $entry) { $appId = [string]$entry.AppID }
  } catch {
    # The known packaged identity below is also valid when StartApps is unavailable.
  }
  if ([string]::IsNullOrWhiteSpace($appId)) { $appId = 'electron.app.DeepSeek Harness' }

  $template = [Windows.UI.Notifications.ToastNotificationManager]::GetTemplateContent(
    [Windows.UI.Notifications.ToastTemplateType]::ToastText02
  )
  $texts = $template.GetElementsByTagName('text')
  [void]$texts.Item(0).AppendChild($template.CreateTextNode($title))
  [void]$texts.Item(1).AppendChild($template.CreateTextNode($body))
  $audio = $template.CreateElement('audio')
  $audio.SetAttribute('silent', 'true')
  [void]$template.DocumentElement.AppendChild($audio)

  $toast = [Windows.UI.Notifications.ToastNotification]::new($template)
  $notifier = [Windows.UI.Notifications.ToastNotificationManager]::CreateToastNotifier($appId)
  $notifier.Show($toast)
  Write-Output 'OK'
} catch {
  [Console]::Error.WriteLine($_.Exception.Message)
  exit 1
}
