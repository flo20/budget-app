import './globals.css'
import GlobalProvider from './providers/GlobalProvider'

export const metadata = {
	title: 'TALLY',
	description: 'Household budgeting app',
}

const themeScript = `
( function(){
    try { 
    const saved = localStorage.getItem("theme")
    if(saved === "light" || saved === "dark"){
    document.documentElement.setAttribute("data-theme", saved)
    return
    }

    const prefersDark = window.matchMedia('(prefers-color-scheme:dark)').matches

    document.documentElement.setAttribute("data-theme", prefersDark ? "dark":"light")

    } catch(_){}
})()`

export default function RootLayout({ children }) {
	return (
		<html
			lang="en"
			data-scroll-behavior="smooth"
			suppressHydrationWarning>
			<head>
				<script dangerouslySetInnerHTML={{ __html: themeScript }} />
			</head>
			<body>
				<GlobalProvider>{children}</GlobalProvider>
			</body>
		</html>
	)
}
