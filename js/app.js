(()=>{
  const S=(k,v)=>localStorage.setItem(k,JSON.stringify(v));
  const G=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v??d}catch(e){return d}};
  const Q=s=>document.querySelector(s);
  const QA=s=>Array.from(document.querySelectorAll(s));
  const R=(h,cls,html)=>{const e=document.createElement(h);if(cls)e.className=cls;if(html!==undefined)e.innerHTML=html;return e};

  const App={
    state:{
      theme:G("tf_theme","light"),
      mode:G("tf_mode","beginner"),
      notif:G("tf_notif",[{t:"Welcome to TaskFlow",ts:Date.now(),u:false},{t:"You were added to Project Alpha",ts:Date.now()-86400000,u:true}]),
      projects:G("tf_projects",[{id:"alpha",name:"Project Alpha",progress:62},{id:"beta",name:"Project Beta",progress:34},{id:"gamma",name:"Project Gamma",progress:88}]),
      members:G("tf_members",[{id:"u1",name:"Alex Kim",role:"Developer",email:"alex@example.com"},{id:"u2",name:"Sam Lee",role:"Designer",email:"sam@example.com"},{id:"u3",name:"Jordan Park",role:"Lead",email:"jordan@example.com"},{id:"u4",name:"Taylor Ray",role:"QA",email:"taylor@example.com"}]),
      tasks:G("tf_tasks",null)
    },
    init(){
      if(!this.state.tasks){
        this.state.tasks=[
          {id:"t1",title:"Design landing",priority:"high",status:"Backlog",assignees:["AK"],desc:"",project:"alpha"},
          {id:"t2",title:"Setup CI",priority:"med",status:"ToDo",assignees:["SL"],desc:"",project:"alpha"},
          {id:"t3",title:"API integration",priority:"high",status:"InProgress",assignees:["JP"],desc:"",project:"alpha"},
          {id:"t4",title:"E2E tests",priority:"low",status:"Testing",assignees:["TR"],desc:"",project:"alpha"},
          {id:"t5",title:"Release v1",priority:"med",status:"Completed",assignees:["AK"],desc:"",project:"alpha"}
        ];
        S("tf_tasks",this.state.tasks);
      }
      document.body.setAttribute("data-theme",this.state.theme);
      document.body.setAttribute("data-mode",this.state.mode);
      this.renderShell();
      this.route();
      this.applyModeLabels();
      this.bindGlobal();
      this.banner();
    },
    page(){return document.body.getAttribute("data-page")},
    renderShell(){
      const page=R("div","app-shell");
      const sb=R("aside","sidebar");
      const logo=`<svg viewBox="0 0 24 24" fill="none"><path d="M4 6h8a2 2 0 0 1 2 2v8" stroke="currentColor" stroke-width="2"/><path d="M20 18h-8a2 2 0 0 1-2-2V8" stroke="currentColor" stroke-width="2"/><path d="M6 4v4M18 16v4" stroke="currentColor" stroke-width="2"/></svg>`;
      sb.appendChild(R("div","brand",logo+"<span>TaskFlow</span>"));
      const groups=[
        {t:"Dashboards",links:[
          {n:"Global",p:"index.html",id:"global",i:"M3 12h18M3 6h18M3 18h18"},
          {n:"Project",p:"project.html",id:"project",i:"M4 4h16v16H4z"},
          {n:"Team",p:"team.html",id:"team",i:"M12 12a4 4 0 1 0-4-4"},
          {n:"Task",p:"task.html",id:"task",i:"M6 4h9l3 3v13H6z"}
        ]},
        {t:"Manage",links:[
          {n:"Settings",p:"settings.html",id:"settings",i:"M12 2v4M12 18v4M4.93 4.93l2.83 2.83"},
          {n:"Pricing",p:"pricing.html",id:"pricing",i:"M4 7h16M4 12h16M4 17h16"}
        ]}
      ];
      groups.forEach(g=>{
        sb.appendChild(R("div","side-title",g.t));
        const wrap=R("div","side-group");
        g.links.forEach(l=>{
          const a=R("a","side-link","<svg viewBox='0 0 24 24' width='18' height='18' fill='none' stroke='currentColor' stroke-width='2'><path d='"+l.i+"'/></svg><span>"+l.n+"</span>");
          a.href=l.p;
          if(this.page()===l.id)a.classList.add("active");
          wrap.appendChild(a);
        });
        sb.appendChild(wrap);
      });

      const tb=R("header","topbar");
      const l=R("div","left");
      const search=R("div","search");
      const si=R("input");
      si.type="search";
      si.placeholder="Search projects, tasks, people";
      search.appendChild(si);
      l.appendChild(search);

      const r=R("div","top-actions");
      const themeSel=R("select");
      ["light","dark","pro"].forEach(t=>{
        const o=document.createElement("option");o.value=t;o.textContent=t.charAt(0).toUpperCase()+t.slice(1);themeSel.appendChild(o)
      });
      themeSel.value=this.state.theme;
      const modeBtn=R("button","btn small",this.state.mode==="beginner"?"Beginner":"Pro");
      modeBtn.id="mode-toggle";
      const bell=R("button","btn small notif-dot","<svg width='18' height='18' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2'><path d='M15 17h5l-1-1v-5a7 7 0 1 0-14 0v5l-1 1h5'/></svg>");
      const notif=R("div","notif");
      const menu=R("div","notif-menu");
      notif.appendChild(bell);
      notif.appendChild(menu);
      const av=R("div","avatar","<span>"+(this.state.mode==="beginner"?"BG":"PR")+"</span>");
      r.appendChild(themeSel);
      r.appendChild(modeBtn);
      r.appendChild(notif);
      r.appendChild(av);
      tb.appendChild(l);
      tb.appendChild(r);

      const content=R("main","content");
      const container=R("div","page");
      content.appendChild(container);
      page.appendChild(sb);
      page.appendChild(tb);
      page.appendChild(content);
      const app=Q("#app");
      app.innerHTML="";
      app.appendChild(page);

      themeSel.addEventListener("change",e=>{this.setTheme(e.target.value)});
      modeBtn.addEventListener("click",()=>{
        const next=document.body.getAttribute("data-mode")==="beginner"?"pro":"beginner";
        this.setMode(next);
        modeBtn.textContent=next==="beginner"?"Beginner":"Pro"
      });
      bell.addEventListener("click",()=>{menu.classList.toggle("active");this.renderNotif(menu)});
      document.addEventListener("click",e=>{if(!notif.contains(e.target))menu.classList.remove("active")});
    },
    setTheme(t){
      this.state.theme=t;
      document.body.setAttribute("data-theme",t);
      S("tf_theme",t);
    },
    setMode(m){
      this.state.mode=m;
      document.body.setAttribute("data-mode",m);
      S("tf_mode",m);
      this.applyModeLabels();
      this.onboarding();
    },
    applyModeLabels(){
      const b=QA("[data-beginner]");
      b.forEach(el=>{
        el.textContent=document.body.getAttribute("data-mode")==="beginner"?el.getAttribute("data-beginner"):el.getAttribute("data-pro")
      });
    },
    renderNotif(menu){
      menu.innerHTML="";
      const list=R("div");
      this.state.notif.forEach(n=>{
        const it=R("div","item",`<div>${n.t}</div><div class="meta">${new Date(n.ts).toLocaleString()}</div>`);
        list.appendChild(it)
      });
      menu.appendChild(list);
    },
    route(){
      const p=this.page();
      if(p==="global")this.mountGlobal();
      if(p==="project")this.mountProject();
      if(p==="team")this.mountTeam();
      if(p==="task")this.mountTask();
      if(p==="settings")this.mountSettings();
      if(p==="pricing")this.mountPricing();
      this.onboarding();
    },
    bindGlobal(){
      document.addEventListener("keydown",e=>{
        if(document.body.getAttribute("data-mode")==="pro"){
          if(e.key==="/"){
            e.preventDefault();
            const i=Q(".search input");
            if(i)i.focus();
          }
          if(e.key==="g"){location.href="index.html"}
          if(e.key==="p"){location.href="project.html"}
          if(e.key==="t"){location.href="team.html"}
          if(e.key==="k"){const b=Q("[data-add-task]");if(b)b.click()}
        }
      });
    },
    banner(){
      const c=Q(".page");if(!c)return;
      const banner=R("div","banner",`<div><strong>Free plan:</strong> 1 active project. Upgrade for more.</div><div><a class="btn primary small" href="pricing.html">Upgrade</a></div>`);
      c.prepend(banner);
    },
    mountGlobal(){
      const c=Q(".page");c.innerHTML="";
      const kpis=R("div","kpis");
      const assigned=this.state.tasks.filter(t=>t.project==="alpha").length;
      const unread=this.state.notif.filter(n=>n.u).length;
      const sprint=68;
      kpis.appendChild(R("div","kpi",`<div class="label">Projects</div><div class="value">${this.state.projects.length}</div><div class="progress"><div class="bar" style="width:80%"></div></div>`));
      kpis.appendChild(R("div","kpi",`<div class="label">Assigned</div><div class="value">${assigned}</div><div class="progress"><div class="bar" style="width:60%"></div></div>`));
      kpis.appendChild(R("div","kpi",`<div class="label">Sprint</div><div class="value">${sprint}%</div><div class="progress"><div class="bar" style="width:${sprint}%"></div></div>`));
      kpis.appendChild(R("div","kpi",`<div class="label">Unread</div><div class="value">${unread}</div><div class="progress"><div class="bar" style="width:${Math.min(100,unread*10)}%"></div></div>`));
      c.appendChild(kpis);

      const grid=R("div","grid cols-2");
      const projects=R("div","panel collapsible");
      projects.appendChild(R("div","panel-head",`<div data-beginner="Your Projects" data-pro="Projects"></div><button class="btn small">New</button>`));
      const body=R("div","panel-body");
      this.state.projects.forEach(p=>{
        const row=R("div","list-item",`<div>${p.name}</div><div style="min-width:180px"><div class="progress"><div class="bar" style="width:${p.progress}%"></div></div></div>`);
        row.addEventListener("click",()=>{location.href="project.html"});
        body.appendChild(row)
      });
      projects.appendChild(body);
      grid.appendChild(projects);

      const assignedPane=R("div","panel collapsible");
      assignedPane.appendChild(R("div","panel-head",`<div data-beginner="Your Tasks" data-pro="Assigned"></div><div class="badge ok">${assigned} active</div>`));
      const ab=R("div","panel-body");
      this.state.tasks.slice(0,6).forEach(t=>{
        ab.appendChild(R("div","list-item",`<div>${t.title}</div><div class="badge ${t.priority==="high"?"danger":t.priority==="med"?"warn":"ok"}">${t.priority}</div>`))
      });
      assignedPane.appendChild(ab);
      grid.appendChild(assignedPane);
      c.appendChild(grid);

      const grid2=R("div","grid cols-2");
      const sprintPane=R("div","panel collapsible");
      sprintPane.appendChild(R("div","panel-head",`<div data-beginner="Current Iteration" data-pro="Sprint"></div><div class="badge warn">Ends in 6d</div>`));
      const sb=R("div","panel-body");
      ["Backlog","ToDo","InProgress","Testing","Completed"].forEach((s,i)=>{
        const pct=[10,20,35,55,70][i];
        sb.appendChild(R("div","list-item",`<div>${s}</div><div style="min-width:180px"><div class="progress"><div class="bar" style="width:${pct}%"></div></div></div>`))
      });
      sprintPane.appendChild(sb);
      grid2.appendChild(sprintPane);

      const notifPane=R("div","panel collapsible");
      notifPane.appendChild(R("div","panel-head",`<div>Notifications</div><div class="badge">${this.state.notif.length} items</div>`));
      const nb=R("div","panel-body");
      this.state.notif.forEach(n=>nb.appendChild(R("div","list-item",`<div>${n.t}</div><div class="meta">${new Date(n.ts).toLocaleString()}</div>`)));
      notifPane.appendChild(nb);
      grid2.appendChild(notifPane);
      c.appendChild(grid2);

      const togglePane=R("div","panel");
      togglePane.appendChild(R("div","panel-head","Quick Toggles"));
      const tb=R("div","panel-body");
      const modeWrap=R("div","list-item",`<div>Mode</div><div><button class="btn small" id="quick-mode">${document.body.getAttribute("data-mode")==="beginner"?"Beginner":"Pro"}</button></div>`);
      tb.appendChild(modeWrap);
      const themeWrap=R("div","list-item",`<div>Theme</div><div><select id="quick-theme"><option value="light">Light</option><option value="dark">Dark</option><option value="pro">Professional</option></select></div>`);
      tb.appendChild(themeWrap);
      togglePane.appendChild(tb);
      c.appendChild(togglePane);
      const qtheme=Q("#quick-theme");qtheme.value=this.state.theme;
      Q("#quick-mode").addEventListener("click",()=>{
        const next=document.body.getAttribute("data-mode")==="beginner"?"pro":"beginner";
        this.setMode(next);
        Q("#quick-mode").textContent=next==="beginner"?"Beginner":"Pro"
      });
      qtheme.addEventListener("change",e=>this.setTheme(e.target.value));
      this.bindCollapsibles();
    },
    mountProject(){
      const c=Q(".page");c.innerHTML="";
      const top=R("div","grid cols-3");
      top.appendChild(R("div","card",`<div class="label">Velocity</div><div class="value">28</div><div class="progress"><div class="bar" style="width:72%"></div></div>`));
      top.appendChild(R("div","card",`<div class="label">Open PRs</div><div class="value">3</div><div class="progress"><div class="bar" style="width:40%"></div></div>`));
      top.appendChild(R("div","card",`<div class="label">Coverage</div><div class="value">86%</div><div class="progress"><div class="bar" style="width:86%"></div></div>`));
      c.appendChild(top);

      const layout=R("div","grid cols-2");
      const kan=R("div","panel");
      kan.appendChild(R("div","panel-head",`<div data-beginner="Task Board" data-pro="Kanban"></div><div><button class="btn small" data-add-task>Add Task</button></div>`));
      const kb=R("div","panel-body");
      const board=R("div","kanban");
      ["Backlog","ToDo","InProgress","Testing","Completed"].forEach(s=>{
        const col=R("div","column");
        col.dataset.status=s;
        col.appendChild(R("div","column-head",`<div>${s}</div><button class="btn small" data-add-col="${s}">+</button>`));
        col.appendChild(R("div","column-body"));
        board.appendChild(col)
      });
      kb.appendChild(board);
      kan.appendChild(kb);
      layout.appendChild(kan);

      const side=R("div","grid cols-1");
      const sprint=R("div","panel collapsible");
      sprint.appendChild(R("div","panel-head","Sprint"));
      const spb=R("div","panel-body",`<div class="list-item"><div>Timeline</div><div style="min-width:220px"><div class="progress"><div class="bar" style="width:68%"></div></div></div></div><div class="list-item"><div>Compare</div><div class="badge">v5 vs v6</div></div>`);
      sprint.appendChild(spb);
      side.appendChild(sprint);
      const analytics=R("div","panel");
      analytics.appendChild(R("div","panel-head","Analytics"));
      const ab=R("div","panel-body");
      const charts=R("div","charts");
      charts.appendChild(R("div","chart",`<canvas data-chart="bar"></canvas>`));
      charts.appendChild(R("div","chart",`<canvas data-chart="line"></canvas>`));
      charts.appendChild(R("div","chart",`<canvas data-chart="pie"></canvas>`));
      ab.appendChild(charts);
      analytics.appendChild(ab);
      side.appendChild(analytics);
      layout.appendChild(side);
      c.appendChild(layout);

      const row2=R("div","grid cols-3");
      const team=R("div","panel collapsible");
      team.appendChild(R("div","panel-head","Team"));
      const tb=R("div","panel-body");
      this.state.members.forEach(m=>tb.appendChild(R("div","list-item",`<div>${m.name}</div><div class="badge">${m.role}</div>`)));
      team.appendChild(tb);
      row2.appendChild(team);

      const files=R("div","panel collapsible");
      files.appendChild(R("div","panel-head","Files"));
      const fb=R("div","panel-body",`<ul class="file-list" id="proj-files"></ul><div class="chat-input"><input type="file" id="file-input"><button class="btn small" id="file-add">Add</button></div>`);
      files.appendChild(fb);
      row2.appendChild(files);

      const chat=R("div","panel");
      chat.appendChild(R("div","panel-head","Project Chat"));
      const cb=R("div","panel-body");
      cb.appendChild(R("div","chat",`<div class="messages" id="proj-messages"></div><div class="chat-input"><input id="proj-msg" placeholder="Type a message"><button class="btn small" id="proj-send">Send</button></div>`));
      chat.appendChild(cb);
      row2.appendChild(chat);
      c.appendChild(row2);

      this.kanban(board);
      this.drawCharts();
      this.files("project");
      this.chat("project");
      this.bindCollapsibles();
    },
    mountTeam(){
      const c=Q(".page");c.innerHTML="";
      const top=R("div","grid cols-3");
      top.appendChild(R("div","card",`<div class="label">Members</div><div class="value">${this.state.members.length}</div><div class="progress"><div class="bar" style="width:100%"></div></div>`));
      top.appendChild(R("div","card",`<div class="label">Workload</div><div class="value">Moderate</div><div class="progress"><div class="bar" style="width:60%"></div></div>`));
      top.appendChild(R("div","card",`<div class="label">On Leave</div><div class="value">0</div><div class="progress"><div class="bar" style="width:0%"></div></div>`));
      c.appendChild(top);

      const panel=R("div","panel");
      panel.appendChild(R("div","panel-head","Roles & Permissions"));
      const pb=R("div","panel-body");
      const table=R("table","table");
      table.innerHTML=`<thead><tr><th>Name</th><th>Role</th><th>Can Edit</th><th>Can Merge</th><th>Can Deploy</th></tr></thead><tbody></tbody>`;
      const body=table.querySelector("tbody");
      const perms=G("tf_perms",{});
      this.state.members.forEach(m=>{
        const tr=document.createElement("tr");
        const rowPerm=perms[m.id]||{edit:true,merge:m.role==="Lead",deploy:false,role:m.role};
        tr.innerHTML=`<td>${m.name}</td><td><select data-role="${m.id}"><option>Developer</option><option>Designer</option><option>QA</option><option>Lead</option><option>Admin</option></select></td><td><input type="checkbox" data-edit="${m.id}"></td><td><input type="checkbox" data-merge="${m.id}"></td><td><input type="checkbox" data-deploy="${m.id}"></td>`;
        body.appendChild(tr);
        tr.querySelector(`[data-role="${m.id}"]`).value=rowPerm.role;
        tr.querySelector(`[data-edit="${m.id}"]`).checked=rowPerm.edit;
        tr.querySelector(`[data-merge="${m.id}"]`).checked=rowPerm.merge;
        tr.querySelector(`[data-deploy="${m.id}"]`).checked=rowPerm.deploy;
      });
      pb.appendChild(table);
      pb.appendChild(R("div","",`<button class="btn primary" id="save-perms">Save</button>`));
      panel.appendChild(pb);
      c.appendChild(panel);

      const workload=R("div","panel");
      workload.appendChild(R("div","panel-head","Workload"));
      const wb=R("div","panel-body");
      this.state.members.forEach((m,i)=>{
        const pct=[50,70,40,60][i%4];
        wb.appendChild(R("div","list-item",`<div>${m.name}</div><div style="min-width:220px"><div class="progress"><div class="bar" style="width:${pct}%"></div></div></div>`))
      });
      panel.appendChild(pb);
      c.appendChild(workload);
      Q("#save-perms").addEventListener("click",()=>{
        const p={};
        this.state.members.forEach(m=>{
          p[m.id]={role:table.querySelector(`[data-role="${m.id}"]`).value,edit:table.querySelector(`[data-edit="${m.id}"]`).checked,merge:table.querySelector(`[data-merge="${m.id}"]`).checked,deploy:table.querySelector(`[data-deploy="${m.id}"]`).checked};
        });
        S("tf_perms",p)
      });
      this.bindCollapsibles();
    },
    mountTask(){
      const c=Q(".page");c.innerHTML="";
      const tId=G("tf_current_task",null);
      const task=(this.state.tasks.find(t=>t.id===tId))||this.state.tasks[0];
      const head=R("div","grid cols-3");
      head.appendChild(R("div","card",`<div class="label">Title</div><div class="value">${task.title}</div><div class="badge ${task.priority==="high"?"danger":task.priority==="med"?"warn":"ok"}">${task.priority}</div>`));
      head.appendChild(R("div","card",`<div class="label">Status</div><div class="value">${task.status}</div><div class="progress"><div class="bar" style="width:${["Backlog","ToDo","InProgress","Testing","Completed"].indexOf(task.status)*25}%"></div></div>`));
      head.appendChild(R("div","card",`<div class="label">Due</div><div class="value">${new Date(Date.now()+5*86400000).toLocaleDateString()}</div><div class="badge">Assignees: ${task.assignees.join(", ")}</div>`));
      c.appendChild(head);

      const layout=R("div","grid cols-2");
      const details=R("div","panel collapsible");
      details.appendChild(R("div","panel-head","Subtasks"));
      const db=R("div","panel-body");
      const st=G("tf_subtasks_"+task.id,[{t:"Design UI",d:false},{t:"Write tests",d:true}]);
      const list=R("div","list");
      st.forEach((s,i)=>{
        const row=R("div","list-item",`<div><input type="checkbox" data-st="${i}" ${s.d?"checked":""}> ${s.t}</div><div class="badge">${s.d?"Done":"Open"}</div>`);
        list.appendChild(row)
      });
      db.appendChild(list);
      details.appendChild(db);
      layout.appendChild(details);
      const files=R("div","panel collapsible");
      files.appendChild(R("div","panel-head","Files"));
      const fb=R("div","panel-body",`<ul class="file-list" id="task-files"></ul><div class="chat-input"><input type="file" id="task-file-input"><button class="btn small" id="task-file-add">Add</button></div>`);
      files.appendChild(fb);
      layout.appendChild(files);
      c.appendChild(layout);

      const row2=R("div","grid cols-2");
      const chat=R("div","panel");
      chat.appendChild(R("div","panel-head","Task Chat"));
      const cb=R("div","panel-body");
      cb.appendChild(R("div","chat",`<div class="messages" id="task-messages"></div><div class="chat-input"><input id="task-msg" placeholder="Comment"><button class="btn small" id="task-send">Send</button></div>`));
      chat.appendChild(cb);
      row2.appendChild(chat);

      const timeline=R("div","panel");
      timeline.appendChild(R("div","panel-head","Activity"));
      const tb=R("div","panel-body",`<div class="timeline"><div class="event"><div class="list-item"><div>Task created</div><div class="meta">${new Date(Date.now()-86400000).toLocaleString()}</div></div></div><div class="event"><div class="list-item"><div>Status changed to ${task.status}</div><div class="meta">${new Date().toLocaleString()}</div></div></div></div>`);
      timeline.appendChild(tb);
      row2.appendChild(timeline);
      c.appendChild(row2);

      QA("[data-st]").forEach(x=>x.addEventListener("change",e=>{
        const i=parseInt(e.target.getAttribute("data-st"));
        st[i].d=e.target.checked;
        S("tf_subtasks_"+task.id,st)
      }));
      this.files("task",task.id);
      this.chat("task",task.id);
      this.bindCollapsibles();
    },
    mountSettings(){
      const c=Q(".page");c.innerHTML="";
      const panel=R("div","panel");
      panel.appendChild(R("div","panel-head","Preferences"));
      const b=R("div","panel-body");
      b.appendChild(R("div","list-item",`<div>Theme</div><div><select id="set-theme"><option value="light">Light</option><option value="dark">Dark</option><option value="pro">Professional</option></select></div>`));
      b.appendChild(R("div","list-item",`<div>Mode</div><div><button class="btn small" id="set-mode">${document.body.getAttribute("data-mode")==="beginner"?"Beginner":"Pro"}</button></div>`));
      b.appendChild(R("div","list-item",`<div>Shortcuts</div><div class="badge pro-only">/ focus, g global, p project, t team, k new task</div><div class="beginner-only">Enabled in Pro mode</div>`));
      panel.appendChild(b);
      c.appendChild(panel);
      const theme=Q("#set-theme");
      theme.value=this.state.theme;
      theme.addEventListener("change",e=>this.setTheme(e.target.value));
      Q("#set-mode").addEventListener("click",()=>{
        const next=document.body.getAttribute("data-mode")==="beginner"?"pro":"beginner";
        this.setMode(next);
        Q("#set-mode").textContent=next==="beginner"?"Beginner":"Pro"
      });
    },
    mountPricing(){
      const c=Q(".page");c.innerHTML="";
      const pricing=R("div","pricing");
      const plans=[
        {n:"Free",p:"$0",f:["1 Project","Basic Boards","Community Support"],a:"Get Started",id:"free"},
        {n:"Pro",p:"$9",f:["Unlimited Projects","Advanced Analytics","Priority Support"],a:"Upgrade",id:"pro"},
        {n:"Enterprise",p:"Contact",f:["SSO","Reporting","Dedicated Support"],a:"Talk to Sales",id:"ent"}
      ];
      plans.forEach(pl=>{
        const card=R("div","price-card",`<div class="label">${pl.n}</div><div class="value">${pl.p}</div><div>${pl.f.map(x=>"<div>• "+x+"</div>").join("")}</div><button class="btn primary" data-sub="${pl.id}">${pl.a}</button>`);
        pricing.appendChild(card)
      });
      c.appendChild(pricing);
      const modal=R("div","modal");
      modal.innerHTML=`<div class="content"><div class="head">Subscribe</div><div class="body"><div class="field"><label>Plan</label><select id="sub-plan"><option>Pro</option><option>Enterprise</option></select></div><div class="field"><label>Email</label><input placeholder="you@company.com"></div></div><div class="foot"><button class="btn" id="sub-cancel">Cancel</button><button class="btn primary">Proceed</button></div></div>`;
      document.body.appendChild(modal);
      QA("[data-sub]").forEach(b=>b.addEventListener("click",()=>{modal.classList.add("active")}));
      Q("#sub-cancel").addEventListener("click",()=>modal.classList.remove("active"));
    },
    onboarding(){
      const mode=document.body.getAttribute("data-mode");
      if(mode!=="beginner")return;
      const key="tf_onboard_"+this.page();
      if(G(key,false))return;
      const ex=Q(".onboarding");if(ex)ex.remove();
      const ob=R("div","onboarding active",`<div class="sheet"><div style="display:flex;justify-content:space-between;align-items:center"><div><strong>Welcome</strong></div><button class="btn small" id="ob-close">Got it</button></div><div style="margin-top:10px">Use the sidebar to switch dashboards. Try toggling themes and beginner mode.</div></div>`);
      document.body.appendChild(ob);
      Q("#ob-close").addEventListener("click",()=>{ob.remove();S(key,true)});
    },
    drawCharts(){
      QA("canvas[data-chart]").forEach(cv=>{
        const ctx=cv.getContext("2d");
        const w=cv.width=cv.clientWidth;
        const h=cv.height=cv.clientHeight;
        ctx.clearRect(0,0,w,h);
        const t=cv.dataset.chart;
        if(t==="bar"){
          const vals=[12,8,14,9,16,10];
          const bw=w/(vals.length*1.6);
          vals.forEach((v,i)=>{
            const x=20+i*(bw*1.6);
            const bh=(v/18)*(h-30);
            ctx.fillStyle=getComputedStyle(document.body).getPropertyValue("--primary");
            ctx.fillRect(x,h-bh-10,bw,bh)
          });
        }
        if(t==="line"){
          const vals=[4,8,6,10,12,9,14,16];
          ctx.strokeStyle=getComputedStyle(document.body).getPropertyValue("--accent");
          ctx.lineWidth=2;ctx.beginPath();
          vals.forEach((v,i)=>{
            const x=20+i*((w-40)/(vals.length-1));
            const y=h-20-(v/18)*(h-40);
            if(i===0)ctx.moveTo(x,y);else ctx.lineTo(x,y)
          });
          ctx.stroke();
        }
        if(t==="pie"){
          const vals=[40,30,20,10];
          const colors=["--primary","--accent","--warn","--danger"].map(c=>getComputedStyle(document.body).getPropertyValue(c));
          let start=0;const cx=w/2,cy=h/2,r=Math.min(w,h)/3;
          vals.forEach((v,i)=>{
            const a=v/100*Math.PI*2;
            ctx.beginPath();
            ctx.moveTo(cx,cy);
            ctx.arc(cx,cy,r,start,start+a);
            ctx.closePath();
            ctx.fillStyle=colors[i%colors.length];
            ctx.fill();
            start+=a
          })
        }
      })
    },
    files(scope,id){
      const list=scope==="project"?Q("#proj-files"):Q("#task-files");
      if(!list)return;
      const key="tf_files_"+scope+(id?("_"+id):"");
      const items=G(key,[]);
      const render=()=>{
        list.innerHTML="";
        items.forEach((f,i)=>{
          const li=R("li","file-item",`<div>${f.name}</div><button class="btn small" data-rem="${i}">Remove</button>`);
          list.appendChild(li)
        });
        QA("[data-rem]").forEach(b=>b.addEventListener("click",e=>{
          const i=parseInt(e.target.getAttribute("data-rem"));
          items.splice(i,1);S(key,items);render()
        }));
      };
      render();
      const inp=scope==="project"?Q("#file-input"):Q("#task-file-input");
      const add=scope==="project"?Q("#file-add"):Q("#task-file-add");
      if(add)add.addEventListener("click",()=>{
        if(inp&&inp.files&&inp.files[0]){
          items.push({name:inp.files[0].name});S(key,items);render()
        }
      })
    },
    chat(scope,id){
      const key="tf_chat_"+scope+(id?("_"+id):"");
      const msgs=G(key,[{me:false,t:"Welcome to chat",ts:Date.now()-3600000}]);
      const list=scope==="project"?Q("#proj-messages"):Q("#task-messages");
      if(!list)return;
      const render=()=>{
        list.innerHTML="";
        msgs.forEach(m=>{
          const row=R("div","message"+(m.me?" me":""),`<div class="bubble">${m.t}<div class="meta">${new Date(m.ts).toLocaleTimeString()}</div></div>`);
          list.appendChild(row)
        });
        list.scrollTop=list.scrollHeight
      };
      render();
      const input=scope==="project"?Q("#proj-msg"):Q("#task-msg");
      const send=scope==="project"?Q("#proj-send"):Q("#task-send");
      const push=()=>{
        if(!input.value.trim())return;
        msgs.push({me:true,t:input.value,ts:Date.now()});
        S(key,msgs);
        input.value="";
        render()
      };
      if(send)send.addEventListener("click",push);
      if(input)input.addEventListener("keydown",e=>{if(e.key==="Enter")push()});
    },
    kanban(board){
      const statuses=["Backlog","ToDo","InProgress","Testing","Completed"];
      const tasks=()=>G("tf_tasks",[]);
      const save=x=>S("tf_tasks",x);
      const render=()=>{
        board.querySelectorAll(".column-body").forEach(c=>c.innerHTML="");
        tasks().forEach(t=>{
          const col=board.querySelector(`.column[data-status="${t.status}"] .column-body`);
          if(!col)return;
          const card=R("div","task-card");
          card.draggable=true;
          card.dataset.id=t.id;
          card.innerHTML=`<div class="task-top"><div class="task-title">${t.title}</div><div class="priority ${t.priority==="high"?"p-high":t.priority==="med"?"p-med":"p-low"}"></div></div><div class="assignees">${t.assignees.map(a=>`<div class="assignee">${a}</div>`).join("")}</div><div class="meta">${t.status}</div>`;
          col.appendChild(card)
        });
        bind()
      };
      const bind=()=>{
        board.querySelectorAll(".column-body").forEach(c=>{
          c.addEventListener("dragover",e=>{e.preventDefault();c.classList.add("drag-over")});
          c.addEventListener("dragleave",()=>c.classList.remove("drag-over"));
          c.addEventListener("drop",e=>{
            e.preventDefault();c.classList.remove("drag-over");
            const id=e.dataTransfer.getData("id");
            const all=tasks();
            const t=all.find(x=>x.id===id);
            if(t){
              t.status=c.parentElement.dataset.status;
              save(all);
              render()
            }
          })
        });
        board.querySelectorAll(".task-card").forEach(card=>{
          card.addEventListener("dragstart",e=>{e.dataTransfer.setData("id",card.dataset.id)});
          card.addEventListener("click",()=>{S("tf_current_task",card.dataset.id);location.href="task.html"});
          card.addEventListener("contextmenu",e=>{e.preventDefault();menu(e.clientX,e.clientY,card.dataset.id)})
        })
      };
      const menu=(x,y,id)=>{
        let m=Q(".context-menu");
        if(!m){m=R("div","context-menu");document.body.appendChild(m)}
        m.innerHTML=`<div class="item" data-act="edit">Edit</div><div class="item" data-act="del">Delete</div>`;
        m.style.display="block";m.style.left=x+"px";m.style.top=y+"px";
        const close=()=>{m.style.display="none";document.removeEventListener("click",close)};
        setTimeout(()=>document.addEventListener("click",close),0);
        m.querySelectorAll(".item").forEach(it=>it.addEventListener("click",()=>{
          const all=tasks();const t=all.find(x=>x.id===id);if(!t)return;
          if(it.getAttribute("data-act")==="del"){
            const i=all.findIndex(x=>x.id===id);all.splice(i,1);save(all);render()
          }else{
            modal(t)
          }
        }))
      };
      const modal=(t)=>{
        let md=Q(".modal");if(md)md.remove();
        md=R("div","modal active",`<div class="content"><div class="head">${t?"Edit Task":"New Task"}</div><div class="body"><div class="field"><label>Title</label><input id="m-title" value="${t?t.title:""}"></div><div class="field"><label>Priority</label><select id="m-prio"><option value="low">low</option><option value="med">med</option><option value="high">high</option></select></div><div class="field"><label>Status</label><select id="m-stat">${statuses.map(s=>`<option>${s}</option>`).join("")}</select></div><div class="field"><label>Assignees</label><input id="m-assign" placeholder="AB, CD" value="${t?(t.assignees||[]).join(", "):""}"></div></div><div class="foot"><button class="btn" id="m-cancel">Cancel</button><button class="btn primary" id="m-save">Save</button></div></div>`);
        document.body.appendChild(md);
        Q("#m-prio").value=t?t.priority:"med";
        Q("#m-stat").value=t?t.status:"ToDo";
        Q("#m-cancel").addEventListener("click",()=>md.remove());
        Q("#m-save").addEventListener("click",()=>{
          const all=tasks();
          if(t){
            t.title=Q("#m-title").value||t.title;
            t.priority=Q("#m-prio").value;
            t.status=Q("#m-stat").value;
            t.assignees=(Q("#m-assign").value||"").split(",").map(s=>s.trim()).filter(Boolean)
          }else{
            const id="t"+Math.random().toString(36).slice(2,7);
            all.push({id,title:Q("#m-title").value||"Untitled",priority:Q("#m-prio").value,status:Q("#m-stat").value,assignees:(Q("#m-assign").value||"").split(",").map(s=>s.trim()).filter(Boolean),project:"alpha"})
          }
          save(all);md.remove();render()
        });
      };
      QA("[data-add-task]").forEach(b=>b.addEventListener("click",()=>modal(null)));
      render();
    },
    bindCollapsibles(){
      QA(".collapsible .panel-head").forEach(h=>{
        h.addEventListener("click",()=>{h.parentElement.classList.toggle("collapsed")})
      })
    }
  };

  document.addEventListener("DOMContentLoaded",()=>App.init());
  window.TaskFlow=App;
})();
