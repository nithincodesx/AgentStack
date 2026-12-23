const bookmarklet = `javascript:(()=>{const match=location.href.match(/^https:\\/\\/github\\.com\\/([^/?#]+\\/[^/?#]+)/);if(!match){alert("Open a GitHub repository page first.");return;}const repo="https://github.com/"+match[1];window.open("https://agent-stack-orpin.vercel.app/checker?repo="+encodeURIComponent(repo),"_blank","noopener");})();`;

export default function BookmarkletLink() {
  return <a className="button button-primary" href={bookmarklet} title="Drag this link to your bookmarks bar">Check this GitHub repo</a>;
}
