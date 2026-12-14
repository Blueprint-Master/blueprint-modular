import { SiteNav } from "./SiteNav";
import { SiteFooter } from "./SiteFooter";
export function StudioShell({children}:{children:React.ReactNode}){
 return <div className="site-shell studioSite"><SiteNav/><main id="main-content">{children}</main><SiteFooter/></div>
}
