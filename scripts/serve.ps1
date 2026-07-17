param(
    [int]$Port = 5501
)

# Dynamically set root relative to script execution context
$root = Resolve-Path (Join-Path $PSScriptRoot "..")
$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add("http://localhost:$Port/")
$listener.Start()
Write-Host "Serving Boba Royal at http://localhost:$Port/" -ForegroundColor Green

$mimeTypes = @{
    '.html' = 'text/html'
    '.css'  = 'text/css'
    '.js'   = 'application/javascript'
    '.png'  = 'image/png'
    '.jpg'  = 'image/jpeg'
    '.jpeg' = 'image/jpeg'
    '.svg'  = 'image/svg+xml'
    '.webp' = 'image/webp'
    '.json' = 'application/json'
}

while ($listener.IsListening) {
    $context = $listener.GetContext()
    $path = $context.Request.Url.AbsolutePath.TrimStart('/')
    
    if ([string]::IsNullOrWhiteSpace($path)) { 
        $path = 'index.html' 
    }

    $file = Join-Path $root $path

    # If it is pointing to a directory, append default file name target
    if (Test-Path $file -PathType Container) {
        $file = Join-Path $file 'index.html'
    }

    # Fallback to check extension-less asset clean paths matches
    if (-not (Test-Path $file -PathType Leaf) -and -not ([System.IO.Path]::HasExtension($file))) {
        if (Test-Path "$file.html" -PathType Leaf) {
            $file = "$file.html"
        }
    }

    if (Test-Path $file -PathType Leaf) {
        $bytes = [System.IO.File]::ReadAllBytes($file)
        $ext = [System.IO.Path]::GetExtension($file).ToLowerInvariant()
        if ($mimeTypes.ContainsKey($ext)) {
            $context.Response.ContentType = $mimeTypes[$ext]
        }
        $context.Response.OutputStream.Write($bytes, 0, $bytes.Length)
    } else {
        # Custom route handling logic fallback instead of breaking completely
        $context.Response.StatusCode = 404
        Write-Host "404 - Not Found: $path" -ForegroundColor Yellow
    }
    $context.Response.OutputStream.Close()
}