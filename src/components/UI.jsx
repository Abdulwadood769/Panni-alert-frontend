import React from 'react'
import {motion} from 'framer-motion'
import {ArrowUpRight} from 'lucide-react'
export function Button({children,variant='primary',className='',...props}){return <motion.button whileHover={{y:-2,scale:1.015}} whileTap={{scale:.97}} className={`btn btn-${variant} ${className}`} {...props}>{children}</motion.button>}
export function Card({children,className='',...props}){return <motion.div initial={{opacity:0,y:14}} animate={{opacity:1,y:0}} transition={{duration:.35}} className={`card ${className}`} {...props}>{children}</motion.div>}
export function SectionTitle({eyebrow,title,sub}){return <div className="section-title"><span className="eyebrow">{eyebrow}</span><h2>{title}</h2>{sub&&<p>{sub}</p>}</div>}
export function Stat({icon:Icon,label,value,delta}){return <Card className="stat-card"><div className="stat-icon"><Icon size={19}/></div><div><span>{label}</span><strong>{value}</strong>{delta&&<small>{delta}</small>}</div><ArrowUpRight className="stat-arrow" size={17}/></Card>}
export function Status({value}){return <span className={`status status-${String(value).toLowerCase().replaceAll(' ','-')}`}>{value}</span>}
export function Empty({title='Nothing here yet',text='New activity will appear here.'}){return <div className="empty"><div className="empty-drop">◌</div><b>{title}</b><span>{text}</span></div>}